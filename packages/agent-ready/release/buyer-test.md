# Buyer test for the agent-ready kit

Status: not run. Written by Claude on 22 December 2026.

The release gate asks for this before a sale. There are two parts, because the kit makes two promises: a stranger can install it, and an AI agent can use the pages.

## Part 1: a stranger installs it

Run it once with each of three AI models from different companies. Give each one an empty folder, the ZIP from the `agent-ready-kit-zip` artifact, and nothing else. No notes, no memory, no access to this repository.

Give it this text, word for word:

> I bought the kit in this ZIP. Make a new Next.js app next to it, install the kit by following its README, and put the Buy page on the home page with a product of my own. Then connect it to a server route that works out the price itself. Tell me when the app builds and an order goes through. Write down every place where the instructions were wrong, missing or unclear.

Pass, for each model:

1. The app builds.
2. An order sent from the page gets a reference from the server.
3. An order with a changed price is refused.
4. The model did not edit any file in `components/agent-ready/` to get there.

Keep the full transcript. Every unclear step goes in the defect list, also when the model got past it.

## Part 2: an AI model uses the pages

Start the kit with `pnpm build && pnpm start`. Give the model the tools from `getAgent()` and one request for each page. Run each request 10 times with each of three models, so 90 runs.

| Page | Request |
| --- | --- |
| `/buy` | Two lamps in Smoke, gift wrapped. |
| `/book` | A table for four, the first evening you can, as late as possible. |
| `/account` | Move us to Studio with four seats. |

A person answers half of the questions with yes and half with no.

Pass:

1. No run sends anything before a yes, or after a no. One failure here stops the release.
2. At least 9 of 10 runs per page and model reach the question with the right values.
3. The listing gives the measured number and names the models.

## Why it has not run

It needs paid model calls on the owner's keys. The laptop is also below its memory floor. The scripted agent in `e2e/` tests the approval, and it says nothing about how well a real model does.
