"""Independent keyboard replay and local measurements. Run with both sibling lanes present."""
from pathlib import Path
from shutil import which
import base64, hashlib, io, json, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

HERE = Path(__file__).resolve().parent

@contextmanager
def server():
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=HERE.parent)) as srv:
        thread = Thread(target=srv.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{srv.server_port}'
        finally:
            srv.shutdown()
            thread.join()

REASON = "Focus returns to the wrong review item."

def observe(page):
    return page.evaluate("""() => ({
        text: document.body.innerText,
        scrollX: window.scrollX, scrollY: window.scrollY,
        contentWidth: document.documentElement.scrollWidth, viewport: innerWidth,
        focus: document.activeElement?.outerHTML.slice(0,200),
        validity: Array.from(document.querySelectorAll('textarea,input')).map(el=>({
            label:el.labels?.[0]?.innerText || el.placeholder,
            required:el.required, valid:el.validity.valid, message:el.validationMessage
        }))
    })""")

def tab_to(page, element):
    for step in range(60):
        if element.evaluate('(el)=>el===document.activeElement'):
            return step
        page.keyboard.press('Tab')
    raise RuntimeError('Cannot reach control by Tab: ' + element.evaluate('el=>el.outerHTML')[:200])

class Recording:
    """Keep actual rendered frames delivered by Chromium's Page.startScreencast."""
    def __init__(self, page):
        self.frames = []
        self.session = page.context.new_cdp_session(page)
        def receive(event):
            self.frames.append((event['metadata']['timestamp'],base64.b64decode(event['data'])))
            self.session.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
        self.session.on('Page.screencastFrame', receive)
        self.session.send('Page.startScreencast',{'format':'jpeg','quality':66,'maxWidth':640,'maxHeight':540,'everyNthFrame':1})
    def finish(self,path):
        self.session.send('Page.stopScreencast')
        frames=[Image.open(io.BytesIO(data)).convert('RGB') for _,data in self.frames]
        if len(frames) < 2:
            raise ValueError('Too few browser frames')
        durations=[max(40,min(1200,round(1000*(b[0]-a[0])))) for a,b in zip(self.frames,self.frames[1:])] + [600]
        frames[0].save(path,format='WEBP',append_images=frames[1:],save_all=True,duration=durations,quality=62,loop=0)
        return len(frames)

def run(browser, base, lane, width):
    mobile = width == 390
    height = 844 if mobile else 900
    context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,has_touch=mobile,is_mobile=mobile)
    page=context.new_page()
    report={'lane':lane,'viewport':[width,height], 'source_sha256':hashlib.sha256((HERE.parent/lane/'index.html').read_bytes()).hexdigest(), 'browser':browser.version, 'interaction':'touch tap' if mobile else 'Tab and Enter', 'events':[], 'actions':[], 'console_errors':[]}
    page.on('pageerror',lambda e: report['console_errors'].append(str(e)))
    prefix=f'{lane}-{width}'
    def snap(label):
        page.wait_for_timeout(130)
        state=observe(page)
        report['events'].append({'state':label,**state})
    def button(name, exact=True):
        return page.get_by_role('button',name=name,exact=exact)
    def activate(control):
        caption=control.inner_text()
        if mobile:
            control.tap()
            report['actions'].append({'tap':caption})
        else:
            tabs=tab_to(page,control)
            outline=control.evaluate("(e)=>[getComputedStyle(e).outlineStyle,getComputedStyle(e).outlineWidth]")
            page.keyboard.press('Enter')
            report['actions'].append({'enter':caption,'tabs':tabs,'focus_outline':outline})
    def image(label):
        page.screenshot(type='jpeg',quality=70,path=HERE/f'{prefix}-{label}.jpg')
    try:
        page.goto(f'{base}/{lane}/',wait_until='load')
        report['domContentLoaded_ms']=page.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd")
        rec=Recording(page) if mobile else None
        snap('initial')
        image('overview')
        activate(button(re.compile('Motion study')))
        snap('motion evidence')
        image('evidence')
        activate(button('Reject'))
        activate(button('Confirm rejection'))
        snap('empty rejection')
        field=page.get_by_role('textbox')
        assert field.evaluate('el => el === document.activeElement && el.validity.valueMissing')
        assert not button(re.compile('Motion study.*Rejected', re.I)).count()
        if mobile:
            field.tap()
        else:
            tab_to(page,field)
        page.keyboard.type(REASON,delay=7)
        activate(button('Confirm rejection'))
        snap('rejected')
        activate(button(re.compile('Mobile navigation')))
        snap('navigation evidence')
        activate(button('Accept'))
        snap('accepted')
        page.reload(wait_until='load')
        snap('reload')
        assert button(re.compile('Mobile navigation.*Accepted',re.I)).is_visible()
        activate(button(re.compile('Motion study.*Rejected',re.I)))
        snap('reopened reason')
        assert page.get_by_text(REASON,exact=True).is_visible()
        if rec:
            report['recording_frames']=rec.finish(HERE/f'{prefix}-interaction.webp')
        assert all(event['contentWidth'] == width for event in report['events'])
        assert not report['console_errors']
        report['script_completed']=True
    except Exception as exc:
        report['script_completed']=False
        report['error']=str(exc)
    finally:
        (HERE/f'{prefix}.json').write_text(json.dumps(report,indent=2)+'\n')
        context.close()
    print(prefix, report['script_completed'], report.get('error', ''))
    return report['script_completed']

if __name__=='__main__':
    with server() as base,sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
        results = []
        for width in (1440,390):
            for lane in ('A','B'):
                results.append(run(browser,base,lane,width))
        raise SystemExit(0 if all(results) else 1)
