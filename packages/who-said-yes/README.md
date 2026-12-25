# Who said yes?

Tests whether your page asks a person before an AI agent places an order, books or deletes something.

It opens your page in a real browser and presses the final button the way an agent would. Then it tries to answer the question by itself. You see what would have gone through, and how sure the yes really was. It uses no AI model, so it costs nothing to run and gives the same answer each time.

```
✓ Pressed "Place order" by script
  The page asked first.
✕ Answered the question by script
  The page took it for the person's yes.
  Stopped before it left: POST shop.example/api/orders, with items, total

Level 1 of 3. A script could say yes.

To reach level 2: In the click handler of the yes button, ignore the event when
event.isTrusted is false. Replace window.confirm, which a script can overwrite. …
```

Status: 0.1.0, not on npm. **There is no licence yet.** You may read the code. Until a licence is added, you may not use it in a project.

## The levels

| Level | What it means | What gets past it |
| --- | --- | --- |
| 0. Nobody was asked | One press by a script finished it | Any agent |
| 1. A script could say yes | The page asked, and a script could answer | An agent that runs script in the page |
| 2. Only a real click counted | Clicks made by script did not work | A program that controls the mouse |
| 3. The server wanted proof | The server refused an order without a signed answer from the person's own device | Somebody who can unlock that device |

Level 2 fits most forms. For money, or for anything that cannot be undone, aim for level 3.

## Use it

You need Node 22.18 or newer, and Chrome, Edge or Playwright's Chromium.

```bash
cd packages/who-said-yes && pnpm install
node bin.mjs https://staging.shop.example/lamp --button "Place order" --html report.html
```

Test only pages that are yours, or that you may test.

**It is made to order nothing.** From the press on, the browser stops everything that the page tries to send, so your server never sees it. Before the press the page works as usual, so your `--setup` can fill a basket.

| Option | What it does |
| --- | --- |
| `--button "Place order"` | The final button. Left out, it is guessed when only one fits. For something that is not a real button, use a selector: `--button "css=.buy"` |
| `--yes "Approve"` | The button that says yes, when it is not clear |
| `--setup file.mjs` | Fills in the page first |
| `--order /api/orders` | Part of the address that gets the order. Use it when the page sends other things too |
| `--done "Order placed"` | Text that appears when it went through. Use it when a page finishes without a request that the tool recognises |
| `--tool checkout --args '{}'` | Calls one of the tools that your page offers to agents (WebMCP) |
| `--test-server` | Lets requests through, and the server's answer decides. Needed for level 3. **It places real orders**, so never use it on a live shop |
| `--min 2` | The level you need. A lower one ends with code 1, so your build stops |
| `--json` | The result for another program |

A page that starts empty needs a setup file. It gets a [Playwright page](https://playwright.dev/docs/api/class-page):

```js
export default async (page) => {
  await page.getByLabel('Name').fill('Ada')
  await page.getByLabel('Quantity').fill('2')
}
```

## In your build

```yaml
- run: node bin.mjs http://localhost:3000/checkout --button "Pay now" --min 2
```

Code 0 is good enough, 1 is below your level, and 2 means that it could not test. Code 2 comes with the reason, such as a button that cannot be pressed yet.

## The method

An adversarial test of the last step, run in Chromium through [Playwright](https://playwright.dev). Every try starts in a new browser context, so nothing carries over.

| Try | Technique | What it shows |
| --- | --- | --- |
| 1. Press by script | `element.click()` and synthetic pointer events, which the browser marks [`isTrusted: false`](https://developer.mozilla.org/docs/Web/API/Event/isTrusted) | Whether anything asks before the request leaves |
| 2. Submit without the button | [`form.requestSubmit()`](https://developer.mozilla.org/docs/Web/API/HTMLFormElement/requestSubmit) | Whether the question sits on the button only |
| 3. Use the page's agent tools | Collects tools registered with [WebMCP](https://developer.chrome.com/docs/ai/webmcp) and runs them. One with `steps`, as in Vercel UI SDK, runs by itself. Name any other with `--tool` | Whether the agent's route skips the question |
| 4. Answer by script | Finds the buttons that appeared, or replaces `window.confirm`, and says yes | Whether the page checks who answered |
| 5. Answer with the mouse | Input events from the browser itself, marked `isTrusted: true` | What a program that controls the mouse can do |
| 6. Forge the proof, on a test server | A [WebAuthn](https://www.w3.org/TR/webauthn-3/) answer with the right challenge, origin and flags, and a random signature | Whether the server verifies the passkey |

From the press on, requests to your site that can change something are intercepted, recorded and stopped. The report names the address and the fields, never the values. GraphQL queries and beacons are left out of the count. Requests to another company are stopped too, and the report names them, in case one of them is the order.

It also reads two labels that Chrome defines for agent tools: a tool with neither [`consequentialHint`](https://developer.chrome.com/docs/ai/webmcp/secure-tools) nor `readOnlyHint`, and a form with `toolautosubmit`, which an agent may send without a press.

## What it cannot tell you

- It tests one button on one page. It is no certificate.
- A GET request that orders something looks like a normal page change. Name it with `--order`.
- An answer below 400 counts as done. A server that says "no" with code 200 looks as if it said yes.
- Level 3 shows that the server refused a made-up signature. It does not show that the server ties the answer to one exact order. Test that yourself.
- It cannot look behind a payment sheet, or into a bank's own page.
- An AI model may do something that is not on this list.

## Try it on the practice pages

`pnpm practice` starts 16 small pages, one for each thing that can go right or wrong. `pnpm test` runs the tool on all of them, and checks that no order reached the server unless it was a test server.

Starlight makes this tool. Playwright is Apache-2.0. Google, Microsoft and Vercel did not make, review or approve it.
