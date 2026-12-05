# Visual Elevation Mesh — Persistent Stewards & Closed-Loop Craft

This document defines how Starlight orchestrates multiple visual development environments and persistent agents so every flagship property achieves coherent, brand-distinct design quality without laptop RAM bloat or AI slop.

## 1. Architecture Split (Why Each Layer Exists)

| Layer | System | Responsibility |
|---|---|---|
| **Persistent State** | Cloudflare Durable Objects + `starlight-commerce-ops` | Holds per-brand steward config, CRO experiments, and visual loop state at `$0` idle. |
| **Taste & Brand Law** | `starlight-design-intelligence/brand-packs/` + **Refero MCP** | Enforces strict brand separation (`frankx`, `sis`, `gencreator`, `arcanea`, `agentic-income`, `vibeclubs`) and locks typography/layout references before coding. |
| **Visual Dev Environments** | **Vercel Preview Deployments** + Local `sds` (`:4321`) | Ephemeral, shareable HTTPS environments per Draft PR across desktop and mobile. |
| **Cloud Eyes** | Cloudflare **`browser-qa`** & **`site-qa`** (Kitesurf + Chromium) | Captures `1440x900`, `768x1024`, and `390x844` PNGs into R2, runs 63-bit DCT perceptual diffs, WCAG AA contrast checks, and P0 CTA checks. |
| **Multimodal Vision Critic** | **Google AI Studio / Gemini Vision** (`Maker != Checker`) | Inspects actual R2 PNGs side-by-side against the Refero lock and brand pack to emit surgical pixel/hierarchy fixes. |
| **Optional 0->1 Sketches** | **Vercel v0** (API key gated) | Rapid concept exploration only; never owns production code or overrides brand tokens. |

## 2. The 5-Stage Closed Visual Loop

1. **Reference Lock:** Query Refero MCP (`refero_search_styles`, `refero_search_screens`) and read `brand-packs/<brand>/DESIGN.md`. Record one leading direction, signal roles, and explicit rejects.
2. **Build in Worktree -> Vercel Preview:** Implement inside an isolated `agent/<harness>/<scope>` worktree and push a Draft PR for an instant Vercel Preview URL.
3. **Cloud Capture:** Run `browser-qa` / `site-qa` (or local CDP Hub `:9223`) against the Preview URL to write `1440x900` and `390x844` PNGs to R2.
4. **Independent Critique:** A different model/harness inspects the PNGs with Gemini Vision against the Refero lock and brand rubric.
5. **Refine & Human Gate:** Maker fixes all P0/P1 defects, re-captures PNGs, and delivers a verified `Before / After + Preview URL` card to Frank via `/commerce` or JarvisOps Desktop.

Canonical machine-readable roster: [visual-steward-roster.v1.json](../portfolio/visual-steward-roster.v1.json).
