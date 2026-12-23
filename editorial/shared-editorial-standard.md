# Shared editorial standard

Public copy should leave the reader clear about the subject, evidence, decision, and next action. Each brand supplies its own rhythm and vocabulary.

## Hard failures

- Rhetorical contrast formulas such as “X, not Y,” “this isn't X, it's Y,” “not just X,” and “more than just X.” Literal negation used for accuracy remains valid.
- Generic marketing frames such as “unlock the power,” “where X meets Y,” “take it to the next level,” and “the possibilities are endless.”
- Unsupported claims about leadership, quality, results, urgency, partnerships, customers, first-person experience, or product readiness.
- Abstract labels that hide an ordinary fact or action.
- Slash-separated prestige labels without a real classification purpose.
- All-caps public prose outside approved acronyms, marks, and compact data labels.
- Meta-writing openers, praise, engagement bait, and generic conclusions.
- Fabricated facts, quotations, citations, endorsements, or intimacy.

## Review signals

- Repeated abstract nouns.
- Formulaic groups of three.
- Uniform paragraph rhythm.
- Stacked formal transitions.
- Dramatic fragment sequences.
- Excessive em dashes.
- Generic adjectives without adjacent evidence.
- Internal taxonomy appearing before reader value.
- Search terms repeated at the cost of natural language.

Signals require judgment. Technical terms such as optimize, robust, verify, align, and leverage remain valid when they carry their exact meaning. Arcanea may use words such as realm, ritual, and journey when the scene or product gives them substance.

## Truth and evidence

- Preserve exact quotations, code, legal wording, data, approved product terms, and necessary technical language.
- Date version-sensitive claims.
- Put proof beside the claim it supports.
- Label shipped capability, active experiment, proposal, and aspiration accurately.
- Disclose affiliate relationships near commercial recommendations.

## Match the language to the place

Choose one of four levels before drafting. **Belief** says what is changing for people and why the work matters. **Category** says what the company or product is. **Offer** names what the visitor gets or makes. **Mechanism** shows how it works, what it costs and where it stops.

A home or product page opens at Offer or Category, in words the visitor already uses. Belief leads on a manifesto, an About page, an essay, a talk, a film, a book or a hiring page. Wherever a belief appears, the same section gives the reader something to check: a named product, a method, a person or a finished piece of work.

Words such as orchestration, agency, continuity, architecture and frontier belong on the page when the detail behind them is there too. The kernel's `editorial/worldview-language.md` lists that detail word by word.

## Final read

Read the copy aloud. Remove any line that sounds engineered to impress. A separate editor or deterministic audit must review generated public copy before release.

## Writing a web page

Give the visitor a reason to stay in the first screen. A listener wants to hear a record. A buyer wants to see what arrives after checkout. A reader opening a fantasy chapter can start in the middle of a scene. Use the opening that belongs to this work. Save a founder's first person for judgments or experiences the founder has actually expressed.

Choose one detail another brand could never inherit by changing the logo. Follow it far enough to reveal a choice or consequence. A production note such as “playback waits on an owned audio file” belongs with the implementation. On a record sleeve the useful words are the track name, what it sounds like and where to play it. When a limitation changes the visitor's decision, say exactly how.

Compose the page around the work. On a music page, give the cover enough room to read and put the listening link beside the title. For software, show the artifact a person gets at the end of a real task. For fiction, choose the scene detail that makes the next line matter. On a phone, reframe around the subject and keep the action in reach. Review the still frame with motion off. Let movement reveal a relationship that the still can only suggest.

| Reader or system | What the page owes them | Check on the candidate |
| --- | --- | --- |
| Visitor | A reason to care, one piece of evidence close to its claim, and an intelligible next move. | Open on a phone. Read the first screen aloud. Follow the primary action to the promised work. |
| Search engine | A descriptive title, a stable canonical address and ordinary links to public work. | Run the design kernel’s `scripts/audit-route-seo.py` on the intended public or preview configuration. Check that important text survives extraction. |
| Answer engine | On factual pages, a passage that answers a real question precisely enough to quote in context. Name its subject, source and any condition that changes the answer. | Ask one question a visitor would ask. Quote the shortest sufficient passage from the page and follow its evidence. Leave a scene, player or checkout free of questions added solely for discovery. |
| Agent performing a task | A stable destination and a clearly named action. Where a supported API, feed or MCP tool exists, link its actual contract from developer documentation. | Follow the same link a visitor receives. Verify the documented input, output and access requirements before claiming an integration. |

Use a shared source for public facts repeated in prose and machine-readable records. Structured data should describe what a visitor can verify. Keep private routes private. Treat eligibility, observed citations and completed customer actions as separate measurements.

Google's guidance covers search and its generative features. It calls for useful original content and ordinary SEO. Special AI files and schema are unnecessary for eligibility. OpenAI documents separate controls for search crawling and training. The site owner sets those policies independently. [Google Search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)
