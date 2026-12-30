# What reviewers said, and what changed

By Claude Opus 5.6, 22 December 2026. The maker wrote this page, the reviewers did not. Their scores are given as they gave them, and nobody has scored the version after the design fixes yet.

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
| Put the sample case in the first screen | Qwen | Done on 30 December 2026, after a second reviewer asked for it, with a real case |
| One column at a time instead of three | Qwen | Not done. It is the real interface, so it is shown whole |
| The four-pointed star alone reads as the common sign for AI | DeepSeek | Open, for Frank. The star is the approved signature, so the pages always show it with its ring and pearl |
| Looks related to Linear, Apple, Stripe and Vercel | DeepSeek | Open. No layout, colour or text was taken from them. Dark screens with thin lines are common ground, and what should set this apart is the ring, the three looks and the case |

Both want these kept: the private office that follows one day of light, the approval tied to the words, the one case that runs through all five sites, and the second reader.

### Design, on the finished pages of commit `341693a`

GPT-6.2 Sol, by OpenAI, played a senior designer who already pays for two libraries of effects. It saw the same rows of pictures, nine screens at full size and the words of six pages.

**17 of 30**, and 3 of 10 for paying 199 euros instead of the next renewal. The bar for a release is 26, so this version is not ready to sell. In its own words: "I wouldn't buy Orbital for €199 because the approval demo is excellent, but after five minutes I still couldn't tell how much of the kit I could use in my own product."

It wants the approval that falls away on the first screen, where a visitor can try it at once. Qwen had asked for the sample case there and we said no. Two reviewers from two makers now want the same, so that was built on 30 December 2026. It also wants a second kind of work beside the lease, less scrolling on a phone, a clearer moment of decision, and a private office that shows its briefing sooner. The first screen now shows a second kind of work and one clear decision. The scrolling on a phone and the private office have not been touched. Nobody has scored the new first screen yet.

### The first screen, chosen from two

The maker made this choice, so it is not a review. Two quick versions were looked at on a desktop and at phone size.

| | What it was | What happened |
|---|---|---|
| The sheet | The headline on the left, and on the right the text with the approval and the receipt under it | Built. It shows a thing a buyer can install, and the word and what it does to the yes are within one glance |
| The sentence | One line of the rule as large as a poster, with the two versions on a line below it | Set aside. It made the headline small, put a whole screen between the word and the yes, had no receipt, and read like an advertisement |

The sentence did one thing better: the old and the new version stood side by side. The receipt does that now.

Three free kits were read on the same day: UI Stacks, assistant-ui and affectUI. The waiting button, the failed answer and the focus on the outcome are things UI Stacks did better than this kit did. No code was taken. None of the three parts that were read ties a yes to a version.

### The approval, next to the one in `packages/agent-ready`

The sister kit had two rules that this one lacked. A script on the page could press the yes, and so could a finger that was already moving when the sheet appeared. Since commit `76699ac` the yes ignores both, and a browser test covers it.

### Code, by Codex on commit `bb330e6`

Nine findings, all real, all fixed at the cause. The [pull request](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/185) has them in full.

| Rank | What could go wrong | What happens now |
|---|---|---|
| P1 | With the AI SDK, a yes kept its old fingerprint when the content behind the same approval changed | A fingerprint is stored under the exact content. Other content has no fingerprint, so it cannot be approved until it has been shown again |
| P1 | A chat that was ready counted as finished, also with a call that had failed or never answered | Finished needs a result from every call. Without one the run says what is not known, and a failed step is named |
| P2 | The desk said "You said not now" after every run without a receipt | Only a real no says so, in the words the request itself gave. A server can hand over its own receipt |
| P2 | The closing words of the film page stayed invisible while the film was late | The words come when their place is reached, in a dark room, with or without the film |
| P2 | Scrolling away from a frame and back left pictures in memory | Every picture being unpacked knows its own place, and late ones are let go |
| P2 | A check of version one that arrived after version two counted for version two | It counts as out of date |
| P2 | When the film broke off half way, the first screen stayed invisible | The first screen comes back whole |
| P2 | A film for wide windows kept playing after the window got narrow, or after motion was turned off | Both are watched while the page is open |
| P2 | On a phone, Back left the page instead of going to the section before | A place chosen in the menu is a step in the history |

Seven unit tests and four browser tests were added for these.

Codex looked again, at commit `387fb45`, and found two edges of the fixes themselves, both P2 and both fixed: a failed call was cleared by a later success of the same tool with another request, and a film that stopped arriving half way left light words on a light picture. One browser test and one more case in a unit test cover them. A third look, at `c5ad0ba`, found nothing.

Found in the same files while fixing them: a run that a person had stopped was announced as finished, two quick presses could answer one approval twice, and for a moment after a yes the page could say that the connection had dropped. All three are fixed. The first and the last need a live chat to see, so no test covers them yet.

### Code, by Codex on commit `a97e0df`

It looked at the approval on the first screen and found two faults in the sample runtime, both P2, both real and fixed. After a yes was lost, a later no to the same request was believed, although the yes had been carried out. And looking up the same answer twice wrote a second receipt and said that the text had changed. Two unit tests cover them. The page and the receipt had no findings.

### Code, by DeepSeek on commit `21c175f`

DeepSeek V4.1 Flash got 14 files twice and ran out of room before writing its answer, so this is not a finished review. Its notes hold one real fault, and it is fixed: after a dropped connection the sample runtime always ended with a receipt, even when the outside world would have said that nothing arrived. It can now end with no receipt and a new question to the person, and a test covers that.

### Found by watching our own films

The page jumped when the approval appeared behind the ring, because a browser cannot hold its place inside something that sticks to the window. Fixed, with a test that measures it.

## Still open

1. A second round of design scores, now with the approval on the first screen.
2. A person who uses a screen reader. The automatic checks pass, and they cannot tell whether it makes sense when spoken.
3. Real phones. Every phone picture comes from Chromium at phone size. Safari and Firefox have not been tried either.
