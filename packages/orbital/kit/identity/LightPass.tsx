'use client'

import { useEffect, useRef, type ComponentProps } from 'react'

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FRAGMENT = `precision highp float;uniform sampler2D t;uniform float f;varying vec2 v;
void main(){vec4 s=texture2D(t,v);vec3 c=s.rgb;float l=dot(c,vec3(.2126,.7152,.0722));
float d=v.x+.435*v.y-mix(-.34,1.78,f);
float e=length(texture2D(t,v+vec2(.002,0.)).rgb-texture2D(t,v-vec2(.002,0.)).rgb);
vec3 k=mix(vec3(1.,.79,.51),vec3(.48,.84,1.),smoothstep(-.05,.05,d));
float g=(exp(-900.*d*d)*.56+exp(-54.*d*d)*.15)*(smoothstep(.06,.68,l)+e*.8);
gl_FragColor=vec4(c+(1.-c)*g*k,1.)*s.a;}`

type Props = Omit<ComponentProps<'img'>, 'children'> & { src: string; alt: string; width: number; height: number }

/**
 * One pass of light over a finished picture, at the kit's light angle. It plays once when the
 * picture is first seen and again when someone presses it. The picture itself is a plain image,
 * so nothing is lost without WebGL, without JavaScript, or when motion is turned down.
 */
export function LightPass({ className, ...img }: Props) {
  const picture = useRef<HTMLImageElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const image = picture.current, canvas = surface.current
    if (!image || !canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let gl: WebGLRenderingContext | null = null
    let phase: WebGLUniformLocation | null = null
    let frame = 0
    let gone = false
    let calm = 0

    const start = () => {
      gl = canvas.getContext('webgl', { premultipliedAlpha: true, powerPreference: 'low-power' })
      if (!gl) return false
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
      const program = gl.createProgram()!
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
      }
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
      const at = gl.getAttribLocation(program, 'p')
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      phase = gl.getUniformLocation(program, 'f')
      return true
    }

    const play = () => {
      if (gone || (!gl && !start())) return
      cancelAnimationFrame(frame)
      const from = performance.now()
      canvas.dataset.on = ''
      const step = (now: number) => {
        const t = Math.min(1, (now - from) / 2800)
        gl!.uniform1f(phase, t)
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
        if (t < 1) frame = requestAnimationFrame(step)
        else delete canvas.dataset.on
      }
      frame = requestAnimationFrame(step)
    }

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      seen.disconnect()
      image.decode().then(() => { if (gone) return; if ('requestIdleCallback' in window) calm = requestIdleCallback(play, { timeout: 1200 }); else play() }, () => {})
    }, { threshold: 0.35 })
    seen.observe(image)
    const host = image.parentElement
    host?.addEventListener('pointerdown', play)
    return () => {
      gone = true
      seen.disconnect()
      if (calm) cancelIdleCallback(calm)
      cancelAnimationFrame(frame)
      host?.removeEventListener('pointerdown', play)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return (
    <span className={['orb-pass', className].filter(Boolean).join(' ')}>
      <img ref={picture} decoding="async" {...img} />
      <canvas ref={surface} aria-hidden="true" />
    </span>
  )
}
