# Open the list, count, and test two versions

By Claude Opus 5.6, 25 December 2026. Everything here is off until the site that hosts the page gives it an address. Without one, the page shows no form, counts nobody and says so.

## Three settings

| Setting, read while the page is built | What it does |
|---|---|
| `NEXT_PUBLIC_ORBITAL_LIST` | The address that stores a sign-up |
| `NEXT_PUBLIC_ORBITAL_PRIVACY` | The page that says what happens to an address. The list stays closed without it |
| `NEXT_PUBLIC_ORBITAL_COUNTS` | The address that takes the counts. Without it nothing is counted, and everybody sees the same first line |

## The server half

The form sends the same fields as the shared `demand-capture` form, so its `/api/waitlist` can take them with `productId` `orbital`. A buyer of the kit who has no server for this can use the two functions in `kit/launch/server.ts`:

```ts
import { collect, join } from '@/components/orbital/launch/server'

const origins = ['https://your-site.example']
export const POST = (request: Request) => join(request, { origins, products: ['your-product'], store, joined: sendConfirmation, later: (work) => after(() => work) })
```

`store` has one function, `update`. It must lock the address while it runs, for example with `select ... for update` in one transaction, or two requests at the same moment lose each other's answers. The first answer to the browser holds a key, and only that key can change answers later. Answers without it are kept under `others`, because anybody can type somebody else's address. Put your host's rate limit in front of both functions.

Three things the kit cannot do for you: send the message that asks a person to confirm, take people off the list, and write your privacy page. Do them before you open the list. Then pass `leave` to the form, so that it says how to get off the list again.

## What the counts can say

Six steps: `seen`, `reached`, `tried`, `copied`, `joined`, `priced`. Each counts once per visit to a page. There is no cookie, nothing is stored on the device, and no number follows a person. So you learn how many reached each step, and never whether somebody came back.

## Testing the first line

`Split` shows half of the visitors the earlier first line. Fix the size before you start, with `needed(rate, lift)`. At a sign-up rate of 3.8 percent, seeing an improvement of one fifth takes about 10,900 visitors for each version. With fewer visitors, talk to ten people instead. `read` answers "too early" until both versions have enough.

Look at either version yourself with `?split-first-line=a` or `=b`. Those visits are not part of the test.
