# Scroll a story without losing the action

Use this pattern when scroll position explains a relationship. Keep the chosen
outcome in application state. Use the timeline only to show how it came about.

## Plan two views

In a fictional map, move a ring into alignment and reveal the route a reader
chose. Leave the destination, next action and keyboard focus still. In a compact
layout, show the aligned map and the route name together. Use a static final
composition when motion is reduced, the runtime fails to load or the viewport
cannot fit the sequence. Keep the text and action available without the artwork.

## Mount one scene

Render the final state in HTML and CSS. Supply the project's approved GSAP and
ScrollTrigger modules on the client after layout is ready. This example assumes
two decorative layers and uses 800px as a sample layout threshold. The numbers
on a scrubbed timeline set relative distances along the scroll range.

```js
function mountStory(root, gsap, ScrollTrigger) {
  const ring = root.querySelector("[data-ring]")
  const trail = root.querySelector("[data-trail]")
  if (!gsap || !ScrollTrigger || !ring || !trail) return () => {}

  gsap.registerPlugin(ScrollTrigger)
  const mm = gsap.matchMedia()
  mm.add("(min-width: 800px) and (prefers-reduced-motion: no-preference)", () => {
    gsap.timeline({
      scrollTrigger: {
        trigger: root, start: "top 75%", end: "bottom 35%", scrub: true
      }
    })
      .from(ring, { rotation: -12, scale: 0.94, duration: 0.6, ease: "none" })
      .from(trail, { opacity: 0, duration: 0.4, ease: "none" }, 0.4)
  }, root)
  return () => mm.revert()
}
```

Save the returned disposer and call it before remounting or leaving the route.
Remove custom listeners and stop any separate media playback in their own
cleanup. Let each scene release its own triggers. Reserve image dimensions
before layout. When content changes geometry, refresh after layout settles.

## Try to break it

- Scrub halfway, reverse, then follow the action with the keyboard. The selected
  route and destination must agree at every position.
- Change the motion preference during a reveal, narrow the window and return
  to desktop. Check that the static state has no leftover transform or opacity.
- Mount two scenes. Dispose one, remount it twice with cleanup, then navigate
  back. Expect one trigger per eligible scene and none after full cleanup.
- Block the animation dependency and repeat on a phone. Keep the ordinary link
  reachable and the story understandable. Record physical and emulated runs separately.

Attach the tested revision, viewport, motion preference, before and after frames,
input trace and observed destination to the owning motion review. A passing
lifecycle test leaves visual quality and performance to the rendered product.

[GSAP media queries and cleanup](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/)
