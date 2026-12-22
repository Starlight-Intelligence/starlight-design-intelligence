# What reviewers said, and what changed

By Claude Opus 5.6, 22 December 2026. The maker wrote this page, the reviewers did not. Their scores are given as they gave them, and nobody has scored the version after the fixes yet.

## Research

What rivals sell, charge and show was read on their own pages on 22 December 2026: [market report](research/market-2026-12-22-Claude.md), with prices in [COMMERCIAL.md](COMMERCIAL.md). How other products show agents at work: [agent-experience report](research/ax-patterns-2026-12-22-Claude.md). The websites studied for the look, and what each decision took from them: [REFERENCES.md](REFERENCES.md).

The buyer is a founder with working agents and a page that looks like every other AI page. Today that buyer picks a parts library, a template, or a studio.

## Bar

| Has to beat | At what | Where it stands |
|---|---|---|
| affectUI, signoff-ui, assistant-ui | Showing that an agent can be trusted | Ahead on the documentation we read: an approval tied to the exact words, a check that goes out of date, an outcome nobody knows yet. Their code was not audited |
| UI Stacks | Number of parts | Behind: 24 parts against 546. We do not compete on this |
| Tailwind Plus, Untitled UI React | Whole sites that belong together | Ahead on one story in three looks. Behind on breadth, on Figma files and on years of updates |
| Framer and template shops | The first five seconds | Not settled. One reviewer calls it more distinctive than those templates, the other would not buy it |

## Refinement

The first complete version is commit `660175c`. The passes after it changed 83 files in `app`, `kit` and `content`, with 1,715 lines added and 577 removed. They replaced a page that explained the kit with one that shows it at work, and added the films.

## Critique

### Design, on the pictures of commit `7d4e018`

Two models from other makers saw the same 22 rows of pictures, desktop and phone, without the reasons behind them.

| Reviewer | Asked to be | Score |
|---|---|---|
| DeepSeek V4.1 Flash | A buyer who has already said no | 13 of 30 |
| Qwen 3.8 27B | A creative director | 22 of 30 |

| What they found | Who | What happened |
|---|---|---|
| The ring cuts across sharp text while you pass through it | both | Fixed. The product stays out of focus while the ring is in front, and comes into focus as the ring leaves the picture |
| Small grey text is hard to read | both | Fixed. Notes went from 13 to 14 pixels, and the faintest ink is stronger in all three looks |
| Half empty desk, half empty letter | DeepSeek | Fixed. The run is further along when you arrive, and the letter is as tall as its words |
| No code anywhere, so it could be a prompt | DeepSeek | Fixed. The storefront shows the files a part arrives as, their length, and the code that runs beside it, all read from the real files |
| "The connection dropped" looks like a real fault on a sales page | Qwen | Fixed. Every part on the wall now says which moment it is for |
| No quick way from one site to another | Qwen | Fixed. Five links stand above the films |
| Phone bar is crowded | DeepSeek | Fixed on the first screen, which has its own buttons. After that the button stays, because it is the one thing we want people to find |
| Unclear words | Qwen | Five rewritten: "its line", "the yes", "better elsewhere", "when the line drops", "let your agent ask". Three kept, because the picture beside them explains them |
| "24 parts, all of them running" was not what the wall showed | DeepSeek | Fixed. The page counts what is running and says so |
| Put the sample case in the first screen | Qwen | Not done. The first line has to say what is for sale, and the case is one scroll away |
| One column at a time instead of three | Qwen | Not done. It is the real interface, so it is shown whole |
| The four-pointed star alone reads as the common sign for AI | DeepSeek | Open, for Frank. The star is the approved signature, so the pages always show it with its ring and pearl |
| Looks related to Linear, Apple, Stripe and Vercel | DeepSeek | Open. No layout, colour or text was taken from them. Dark screens with thin lines are common ground, and what should set this apart is the ring, the three looks and the case |

Both want these kept: the private office that follows one day of light, the approval tied to the words, the one case that runs through all five sites, and the second reader.

### Code, on commit `21c175f`

**This review is not finished.** DeepSeek V4.1 Flash got 14 files twice and ran out of room before writing its answer. Its notes hold one real fault, and it is fixed: after a dropped connection the sample runtime always ended with a receipt, even when the outside world would have said that nothing arrived. It can now end with no receipt and a new question to the person, and a test covers that.

While reading the same files again, one more was found: two quick presses could answer the same approval twice through the AI SDK adapter. Only the first one counts now.

### Found by watching our own films

The page jumped when the approval appeared behind the ring, because a browser cannot hold its place inside something that sticks to the window. Fixed, with a test that measures it.

## Still open

1. A finished code review by a model from another maker, on the final commit.
2. A second round of scores after the fixes.
3. A person who uses a screen reader. The automatic checks pass, and they cannot tell whether it makes sense when spoken.
4. Real phones. Every phone picture comes from Chromium at phone size.
