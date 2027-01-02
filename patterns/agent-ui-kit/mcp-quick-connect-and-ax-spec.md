# MCP quick connect, agent experience and AI search

Lead author: Claude Code (`claude-fable-5-2`), 2 January 2027, revision 2. Review state: revision 1 (`2cc1b98`) was blocked by an independent Codex review; this revision adds the card-before-catalog prerequisite and waits for re-verification. Every live figure below was measured on 2 January 2027 with `curl` from one machine and describes that moment. Protocol facts come from the [MCP 2026-07-28 changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), the [`server/discover` page](https://modelcontextprotocol.io/specification/2026-07-28/server/discover), [SEP-2127](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) and the Server Card extension's [`docs/discovery.md`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md) and [`schema.ts`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/schema.ts).

Agent experience (AX) is what a visitor's agent meets when it is sent to one of our sites: can it find the product, read what it is, connect to it, and finish a task with a clear result. This file gives the checklist, the measured state of six sites, and templates for the four discovery files and three JSON-LD types.

## 1. What MCP 2026-07-28 changed for a site owner

- The protocol is stateless. The `initialize` handshake and the `Mcp-Session-Id` header are gone. Each request carries its protocol version and client capabilities in `_meta`.
- Every server must implement `server/discover`, which returns `supportedVersions`, `capabilities`, optional `instructions` and the server's name and version in `_meta`.
- Every result carries `resultType`: `complete`, or `input_required` when the server needs something from the client before it can finish (the multi round-trip pattern used for approvals).
- Over Streamable HTTP the request must name its method in an `Mcp-Method` header that matches the JSON body. Five of our endpoints returned error `-32020` on 2 January 2027 until that header was sent.
- Stream resumption is removed. A broken response stream loses the request, and closing the stream cancels it.
- Server Cards are an optional extension, separate from the core revision. A card is a static JSON document with the media type `application/mcp-server-card+json`. It holds identity and connection details. It does not list tools, resources or prompts; those are read at run time.

Two consequences for our pages. A card can drift from the running server, so clients are told to prefer the live `server/discover` values, and we verify the card against the endpoint on every release. A card is unverified when read, so nothing security-relevant may depend on it.

## 2. Measured state, 2 January 2027

`✓` means HTTP 200 after redirects. Versions are what the endpoint itself answered.

| Site | `/.well-known/mcp/server-card.json` | `/.well-known/ai-catalog.json` | `/.well-known/agent.json` | `/llms.txt` | MCP endpoint | `server/discover` versions | Human connect page |
| --- | --- | --- | --- | --- | --- | --- | --- |
| starlightintelligence.ai | 404 | 404 | ✓ | ✓ | `/mcp` | `2026-07-28` (server `starlight-department-catalog` 0.3.0) | none; `/mcp` is the endpoint and answers GET with 405 |
| frankx.ai | 404 | ✓ | ✓ | ✓ | `/api/mcp` | rejects `2026-07-28`; lists `2025-11-25`, `2025-06-18`, `2025-03-26`, `2024-11-05`, `2024-10-07` | `/mcp` is 404 |
| agenticincome.ai | 404 | ✓ | ✓ | ✓ | `/api/mcp` | `2026-07-28` (server `agentic-income` 1.0.0) | `/mcp` ✓ |
| agenticpassiveincome.com | 404 | 404 | ✓ | ✓ | `/api/mcp` | `2026-07-28` (server `agentic-passive-income` 1.0.0) | `[OPEN]` not probed as a page |
| arcanea.ai | ✓ (older shape) | ✓ | ✓ | ✓ | `/api/mcp` | 401, authentication required | `/mcp` ✓ |
| gencreator.ai | ✓ (schema shape) | ✓ | ✓ | ✓ | `/api/mcp` | `2026-07-28` (server `gencreator` 0.5.3) | `/mcp` ✓ |

Also measured:

- The Cloudflare Worker at `https://starlight-mcp.frankxai.workers.dev/mcp` answers `server/discover` with `2026-07-28`, server `starlight-mcp` 0.1.0, and the `io.modelcontextprotocol/skills` extension. It also answered a legacy `initialize` at `2025-06-18`. It serves no server card (404).
- The two live cards disagree in shape. gencreator.ai follows the extension schema (`$schema`, `name`, `version`, `remotes`). arcanea.ai uses an earlier layout (`schemaVersion`, `serverInfo`, `transport`, a `tools` array). The extension schema has no `tools` field, and the gencreator.ai card's top-level `capabilities` field is also outside it.
- gencreator.ai's card lists four protocol versions while its `server/discover` lists one. Older versions are negotiated through the legacy handshake, so both can be true; each listed version still needs its own probe.
- The `$schema` URL the extension requires (`https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json`) returned 404. Validate against the extension repository's `schema.json` until it resolves.
- The root title of frankx.ai reads "FrankX · Music, books and imagined worlds by Frank Riemer". It carries none of the words a buyer of AI architecture or agent teams would search for.

## 3. Quick connect

"Quick connect" is our name for the panel that gets a visitor's agent connected in one paste. MCP defines no feature by that name.

### Where it lives

Each site has a human page at `/mcp` and a machine endpoint. The page explains and links; the endpoint answers JSON-RPC. Where the endpoint itself is at `/mcp` (starlightintelligence.ai), the human page moves to `/connect` and the endpoint's 405 text on GET names that address.

### `ConnectPanel` anatomy

1. **One sentence** saying what an agent can do once connected and what it cannot, for example "Read-only: search skills and playbooks. Nothing is published or purchased."
2. **Endpoint** in monospace with a Copy button, and the authentication requirement in words: "No sign-in needed" or "Needs an account".
3. **Client tabs.** One tab per client, each with one command or config block and its own Copy button. The order is the table below.
4. **Verify line.** The protocol versions the endpoint answered and the date they were checked, drawn with `ProvenanceStamp`.
5. **Links** to the server card, `llms.txt` and the tool list.

States: Ready; Copied (the button reads "Copied" for 2 seconds and a polite live region says "Copied to clipboard"); Endpoint unreachable (the panel stays usable and says the last check failed, with its time).

Layout: on desktop the tabs are a horizontal list and the code block is at most 720 wide. On mobile the tabs become a native select or a scrollable tab list with visible overflow, the code block scrolls horizontally inside its box, and Copy is 44 by 44. Tabs follow the WAI-ARIA tabs pattern: arrow keys move between tabs, `Tab` moves into the panel.

### Client snippets

Replace the name and URL. Sources and check dates are in the last column; re-check a line before publishing it.

| Client | Connect | Source |
| --- | --- | --- |
| Claude Code | `claude mcp add --transport http starlight https://starlightintelligence.ai/mcp` | Live gencreator.ai connect page, verified there 19 October 2026 |
| Codex | `codex mcp add starlight --url https://starlightintelligence.ai/mcp` | Same page, same date |
| OpenCode | `opencode mcp add starlight --url https://starlightintelligence.ai/mcp` | [OpenCode MCP docs](https://opencode.ai/docs/mcp-servers/), read 2 January 2027 |
| Hermes | In `~/.hermes/config.yaml`: `mcp_servers:` then `starlight:` then `url: "https://starlightintelligence.ai/mcp"` | [Hermes MCP docs](https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp), read 2 January 2027 |
| Grok (API) | Tool entry `{"type": "mcp", "server_url": "https://starlightintelligence.ai/mcp", "server_label": "starlight"}` | [xAI remote MCP tools](https://docs.x.ai/docs/guides/tools/remote-mcp-tools), read 2 January 2027 |
| Cursor | In `.cursor/mcp.json`: `{"mcpServers": {"starlight": {"url": "https://starlightintelligence.ai/mcp"}}}` | [Cursor MCP docs](https://cursor.com/docs/context/mcp) confirm the `mcpServers` key, read 2 January 2027; the `url` field is `[OPEN]`, confirm before publishing |
| Antigravity | `agy mcp add --type http starlight https://starlightintelligence.ai/mcp`, or `serverUrl` in `~/.gemini/config/mcp_config.json` | [Antigravity MCP docs](https://antigravity.google/docs/mcp), read 2 January 2027 |
| Any client | `{"mcpServers": {"starlight": {"type": "http", "url": "https://starlightintelligence.ai/mcp"}}}` in `.mcp.json` | Live gencreator.ai connect page |
| Slack | No connect command. Slack reads a shared link through its unfurler, so the checks are the link preview items in section 4, part G. | Checklist G |

Hermes as a YAML block:

```yaml
mcp_servers:
  starlight:
    url: "https://starlightintelligence.ai/mcp"
```

Rules for the panel:

- Every snippet is tested against the deployed endpoint before it ships, and the panel prints the date of that test.
- A snippet never contains a real key. Where a header is needed it reads `Authorization: Bearer YOUR_TOKEN` and the page says where the token comes from.
- The panel states the authority of the connection in words a person can repeat: read-only, draft-only, or which actions need a human yes.
- If the endpoint requires the `Mcp-Method` header, the raw `curl` probe on the page includes it.

## 4. AX and AI search checklist

Each line is a pass or fail check against the deployed origin.

### A. Discovery files

- [ ] `/.well-known/mcp/server-card.json` returns 200 with a body that validates against the Server Card schema. This path is the estate's convention and the one our sweeps probe.
- [ ] The same card is served at `<mcp-endpoint>/server-card`, the location the extension reserves, with `Content-Type: application/mcp-server-card+json` when the client sends that `Accept` value.
- [ ] `/.well-known/ai-catalog.json` returns 200 with `Content-Type: application/ai-catalog+json` and one entry per server whose `type` is `application/mcp-server-card+json`. Every entry's `url` already answers 200 with a valid card; the catalog is published after the card, never before it.
- [ ] Card responses carry `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET`, `Access-Control-Allow-Headers: Content-Type, If-None-Match`, `Access-Control-Expose-Headers: ETag`, `Cache-Control: public, max-age=3600` and an `ETag`.
- [ ] `/.well-known/agent.json` returns 200 and every URL inside it returns 200.
- [ ] `/llms.txt` returns 200 as `text/plain`, and every link in it returns 200.
- [ ] No discovery file contains the string `REPLACE_`.
- [ ] Apex and `www` return the same files. A redirect is fine; a 404 on one host is a fail.

### B. Card matches the running server

- [ ] `name`, `version` and `title` equal the `serverInfo` returned by `server/discover`.
- [ ] Every entry in `supportedProtocolVersions` was answered by the endpoint: the modern revision through `server/discover`, each legacy revision through `initialize`.
- [ ] `remotes[].url` is the URL that answered, after redirects.
- [ ] The card lists no tools, resources or prompts and has no `capabilities` field.
- [ ] `description` and `title` are each 100 characters or fewer and say the same thing as the visible page.

### C. The endpoint behaves

- [ ] A `server/discover` POST with `Mcp-Method: server/discover` returns `resultType: "complete"`.
- [ ] A GET returns 405 with one line of text saying where the human page is.
- [ ] An unsupported version returns an error that lists the supported ones.
- [ ] Tools are returned in a stable order.
- [ ] Every tool result ends in a message an agent can act on: done, failed and why, or what is missing.
- [ ] Actions that publish, send, spend or delete are absent from the public endpoint or return `input_required` for a human decision.

### D. HTML a visitor's agent can read

- [ ] Name, category, what is included, price, limits and works-with are text in the HTML. None of them exists only inside an image or a canvas.
- [ ] One `h1`, headings in order, links and buttons whose text says what they do, a label on every form field.
- [ ] The first 200 words of the main content say what the product is, who it is for and the one action.
- [ ] Each action ends in a visible text result.
- [ ] A sample run is labelled as a sample in text next to it.
- [ ] Content needed to understand the page is present without JavaScript, or the server renders it.
- [ ] There are no instructions addressed to agents that a person cannot see.

### E. Title, description and structured data

- [ ] The title names the product and its category in words buyers search for, in 60 characters or fewer.
- [ ] The meta description states the result and the one action, in 160 characters or fewer.
- [ ] A canonical link is present and points at the host that answers.
- [ ] JSON-LD parses and every value in it appears on the visible page.
- [ ] `SoftwareApplication.offers` is present only when that price is approved and a visitor can act on it. No `aggregateRating` or `review` without real, attributable reviews.
- [ ] `FAQPage` wraps only questions that are visible on the page with the same answers.
- [ ] `dateModified` matches the last real content change.

### F. Crawl policy

- [ ] `robots.txt` states an explicit decision for each of these agents, and the owner made it: `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`.
- [ ] Search and user-triggered fetchers are decided separately from training crawlers.
- [ ] `/.well-known/`, `/llms.txt` and the connect page are allowed for every agent that is allowed anything.
- [ ] A sitemap is listed and contains the connect page.

### G. Link previews, including Slack

- [ ] `og:title`, `og:description`, `og:image` (1200 by 630, under 1 MB, text readable at thumbnail size) and `og:url` are in the server-rendered HTML.
- [ ] The page returns 200 with those tags to the `Slackbot-LinkExpanding` user agent.
- [ ] The preview text states what the product is without the page open.

### H. Honesty

- [ ] Every "works with" name has a working integration behind it.
- [ ] A count such as the number of tools is generated from the endpoint at build time or carries its date.
- [ ] Nothing on the page or in a discovery file says partner, trusted by or recommended by without written evidence.

`llms.txt` and JSON-LD help agents that fetch them. Google's guidance is that special AI files and schema are unnecessary for eligibility in its search features, and FAQ rich results have been limited to a narrow set of sites since 2023. Treat both as clarity for machines and promise no ranking effect.

## 5. Templates

Replace every `REPLACE_` value and every example URL. Release check A fails while any remains. The examples use Starlight's measured values so the shape is concrete.

### 5.1 `/.well-known/mcp/server-card.json`

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  "name": "ai.starlightintelligence/starlight-department-catalog",
  "version": "0.3.0",
  "title": "Starlight Department Catalog",
  "description": "Public, read-only discovery and deterministic planning for Starlight Department OS packages.",
  "websiteUrl": "https://starlightintelligence.ai",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://starlightintelligence.ai/mcp",
      "supportedProtocolVersions": ["2026-07-28"]
    }
  ],
  "_meta": {
    "ai.starlightintelligence/connectGuide": "https://starlightintelligence.ai/connect",
    "ai.starlightintelligence/documentation": "https://starlightintelligence.ai/llms.txt",
    "ai.starlightintelligence/authentication": "None for public read-only tools.",
    "ai.starlightintelligence/authority": "read-only",
    "ai.starlightintelligence/lastVerified": "2027-01-02"
  }
}
```

The identity, version, endpoint and protocol version in this example are the values starlightintelligence.ai answered on 2 January 2027. The `/connect` page it names does not exist yet (remediation item 8), and the `name` is a proposal until the site owner confirms it.

Field rules from the schema: `name` is reverse DNS with exactly one slash, 3 to 200 characters, pattern `^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$`. `version` is an exact version with no range, at most 255 characters. `description` and `title` are 1 to 100 characters. `remotes[].type` is `streamable-http` or `sse`. `_meta` keys are namespaced by reverse DNS and never advertise capabilities.

### 5.2 `/.well-known/ai-catalog.json`

Prerequisite: the card comes first. A catalog entry must not be published until the server card it points to is live and validated. Both addresses must answer a `GET` with HTTP 200 and a body that parses as JSON and passes the field rules in 5.1: the site's `/.well-known/mcp/server-card.json`, and the `url` written in the entry. Run the probes in section 6 against the deployed origin and keep the output as evidence. The block below is a future template. On 2 January 2027 starlightintelligence.ai answered 404 at `/.well-known/mcp/server-card.json`, at `/mcp/server-card` and at `/.well-known/ai-catalog.json`, so it ships only after remediation item 1 is done and checked.

```json
{
  "specVersion": "1.0",
  "entries": [
    {
      "identifier": "urn:air:starlightintelligence.ai:mcp:starlight-department-catalog",
      "type": "application/mcp-server-card+json",
      "url": "https://starlightintelligence.ai/mcp/server-card"
    }
  ]
}
```

### 5.3 `/.well-known/agent.json`

This is the estate's own discovery file, identified by its `schema` value. It is separate from an A2A Agent Card, and it says so, so a client that looks for one is not misled.

```json
{
  "schema": "starlight.agent-discovery.v1",
  "name": "REPLACE_PRODUCT_NAME",
  "description": "REPLACE_ONE_SENTENCE_THAT_MATCHES_THE_VISIBLE_PAGE",
  "url": "https://REPLACE_HOST",
  "owner": { "name": "REPLACE_OWNER_NAME" },
  "mcp": {
    "endpoint": "https://REPLACE_HOST/api/mcp",
    "transport": "streamable-http",
    "protocolVersions": ["2026-07-28"],
    "serverCard": "https://REPLACE_HOST/.well-known/mcp/server-card.json",
    "connectGuide": "https://REPLACE_HOST/mcp",
    "authentication": "REPLACE_none_OR_account_OR_oauth"
  },
  "discovery": {
    "aiCatalog": "https://REPLACE_HOST/.well-known/ai-catalog.json",
    "llmsTxt": "https://REPLACE_HOST/llms.txt",
    "sitemap": "https://REPLACE_HOST/sitemap.xml"
  },
  "authority": "REPLACE_read-only_OR_draft-only_OR_approval-required",
  "humanOnly": ["publishing", "purchasing", "credential changes", "irreversible external actions"],
  "boundaries": {
    "checkoutFailClosedWhenGated": true,
    "requiresHumanApprovalFor": ["payments", "externalSends", "deletions"]
  },
  "a2a": { "published": false },
  "lastVerified": "REPLACE_YYYY-MM-DD"
}
```

### 5.4 `/llms.txt`

```text
# REPLACE_PRODUCT_NAME

> REPLACE: one sentence saying what it is, who it is for, and the result they get.

REPLACE: two or three plain sentences. What works today. What needs an account. What never happens without a person's approval.

## Use now

- [Home](https://REPLACE_HOST/): REPLACE what the visitor can do there
- [Connect an agent](https://REPLACE_HOST/mcp): endpoint, commands for Claude Code, Codex, OpenCode, Hermes, Grok, Cursor and Antigravity
- [REPLACE first useful page](https://REPLACE_HOST/REPLACE_PATH): REPLACE the result it gives

## For agents

- [MCP endpoint](https://REPLACE_HOST/api/mcp): Streamable HTTP, protocol 2026-07-28, REPLACE authentication
- [Server card](https://REPLACE_HOST/.well-known/mcp/server-card.json): identity and connection details
- [Agent discovery](https://REPLACE_HOST/.well-known/agent.json): endpoints, authority and human-only actions

## Limits

- REPLACE: what is a sample and what is live
- REPLACE: what is unavailable or on a waitlist, with the date

## Optional

- [Full text](https://REPLACE_HOST/llms-full.txt): every section in one file
```

### 5.5 JSON-LD: `Organization`

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://REPLACE_HOST/#organization",
  "name": "REPLACE_ORGANIZATION_NAME",
  "url": "https://REPLACE_HOST/",
  "logo": "https://REPLACE_HOST/REPLACE_LOGO_PATH.png",
  "description": "REPLACE_ONE_SENTENCE_THAT_APPEARS_ON_THE_PAGE",
  "founder": { "@type": "Person", "name": "REPLACE_FOUNDER_NAME" },
  "sameAs": ["https://github.com/REPLACE_ORG"]
}
```

### 5.6 JSON-LD: `SoftwareApplication`

Include `offers` only for a price that is approved and actionable on the page. A product on a waitlist has no `offers` block.

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://REPLACE_HOST/#software",
  "name": "REPLACE_PRODUCT_NAME",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Web",
  "url": "https://REPLACE_HOST/",
  "description": "REPLACE_ONE_SENTENCE_THAT_APPEARS_ON_THE_PAGE",
  "softwareVersion": "REPLACE_VERSION",
  "dateModified": "REPLACE_YYYY-MM-DD",
  "publisher": { "@id": "https://REPLACE_HOST/#organization" },
  "featureList": [
    "REPLACE: a capability a visitor can use today",
    "REPLACE: a second capability a visitor can use today"
  ],
  "softwareHelp": { "@type": "CreativeWork", "url": "https://REPLACE_HOST/mcp" }
}
```

### 5.7 JSON-LD: `FAQPage`

Use only on a page that shows these questions and answers. Three questions every agent-facing product page should be able to answer:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Which coding agents can connect to REPLACE_PRODUCT_NAME?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "REPLACE: the clients tested against the endpoint, each with its test date."
      }
    },
    {
      "@type": "Question",
      "name": "What can a connected agent do without a person approving it?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "REPLACE: the read-only or draft-only actions, and the actions that always wait for a person."
      }
    },
    {
      "@type": "Question",
      "name": "Is the run on the page live or a sample?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "REPLACE: which parts replay a recorded sample and which call a model, and on whose key."
      }
    }
  ]
}
```

## 6. Probe commands

Run these against the deployed origin. They are the evidence for sections A to C.

```bash
HOST=https://starlightintelligence.ai
MCP=$HOST/mcp

# A. discovery files
for p in /.well-known/mcp/server-card.json /.well-known/ai-catalog.json /.well-known/agent.json /llms.txt; do
  curl -s -L -o /dev/null -w "%{http_code} %{content_type} $p\n" "$HOST$p"
done

# A. card at the reserved location, with the card media type
curl -s -L -H "Accept: application/mcp-server-card+json" -D - -o /dev/null "$MCP/server-card"

# B and C. what the running server says
curl -s -X POST "$MCP" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: server/discover" \
  -d '{"jsonrpc":"2.0","id":"d1","method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientInfo":{"name":"probe","version":"1.0"},"io.modelcontextprotocol/clientCapabilities":{}}}}'

# C. GET on the endpoint should be 405 with a pointer to the human page
curl -s -o /dev/null -w "%{http_code}\n" "$MCP"

# G. what Slack's unfurler receives
curl -s -L -A "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)" "$HOST/" | grep -o -i '<meta property="og:[^>]*>'

# A. no unfilled template values
curl -s -L "$HOST/.well-known/mcp/server-card.json" | grep -c "REPLACE_"
```

## 7. Remediation, in order

The machine-readable list with owners and evidence is in [`brand-mapping.json`](brand-mapping.json) under `liveAxRemediation`.

1. Publish a schema-shaped server card on starlightintelligence.ai, frankx.ai, agenticincome.ai and agenticpassiveincome.com, each built from that site's own `server/discover` answer.
2. Add `/.well-known/ai-catalog.json` on starlightintelligence.ai and agenticpassiveincome.com, once item 1 is live there and each card answers 200 and validates.
3. Give frankx.ai a human connect page at `/mcp`.
4. Decide whether frankx.ai's endpoint adopts `2026-07-28`. Until it does, its card lists only the versions it answered.
5. Decide the frankx.ai root title. The gap is measured; the wording is the owner's call.
6. Move arcanea.ai's card to the schema shape and drop the `tools` array.
7. Remove the top-level `capabilities` field from gencreator.ai's card and probe each legacy version it lists.
8. Give starlightintelligence.ai a human connect page, since `/mcp` there is the endpoint.
9. Serve a server card from the Starlight MCP Worker or list it in a catalog on a domain we control.

Items 1 to 3 change public routes on live sites. They are staged by the owning site lanes and released through each site's own gate.
