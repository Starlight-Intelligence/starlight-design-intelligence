# Marks, pictures and film

By Claude Opus 5.6, 22 December 2026. The list with every file, its fingerprint and its origin is [assets.json](assets.json). A script writes it, and the checks fail when it is out of date. This page says what may go where.

## The six boards Frank approved

They are ChatGPT pictures. Each file carries OpenAI's signed content credentials. The originals stay in Frank's Downloads folder and are not in this repository.

| Board | What it shows | What we used it for |
|---|---|---|
| Starlight Orbital Glass Identity Board | The whole mark system | To check the vectors that already existed. Not shipped |
| Luminous Glass Orbital Emblem Board | The emblem on several grounds | Reference for material and light. Not shipped |
| Blue orbital glass emblem | One emblem in cobalt on black | Cut out as `emblem-alpha` |
| Orbital Glass, Porcelain Eclipse | Clear star on champagne paper | `paper`, and `porcelain` after a colour grade |
| Orbital Glass, Midnight Meridian | Cobalt and copper star on black | `midnight` |
| Orbital Glass, First Light | The star on a dark stage | `stage` |

Two file names do not match what is in the picture. The board called Porcelain Eclipse has champagne paper, which is the ground of First Light. The board called First Light is a dark stage. We went by the picture and left the names alone.

## Which mark to use

| Size or place | File |
|---|---|
| 32 pixels and up | `orbit-ink.svg` on light, `orbit-reverse.svg` on dark |
| 24 to 31 pixels | `companion-ink.svg`, `companion-reverse.svg` |
| 16 to 23 pixels, browser tab | `micro.svg` |
| With the name | `lockup-horizontal-*`, `lockup-stacked-*`, `wordmark-ink.svg` |
| App icon | `icon-192.png`, `icon-512.png` |
| Large and alone, on a dark page | `midnight-1254.webp`, with one pass of light over it |

The vectors are the ones already pinned in [brand-packs/sis/CURRENT_SIGNATURE.md](../../../brand-packs/sis/CURRENT_SIGNATURE.md), byte for byte. Nothing was redrawn.

## What goes out with the kit and what stays

| | Goes to buyers | Stays with Starlight |
|---|---|---|
| The four-pointed star, in any form | | yes |
| The ring, the pearl, the disc, the lens and the ribbon | yes | |
| The films | yes | |
| The Blender scenes they come from | yes | |
| Screenshots and recordings of the sample sites | | yes, only the page about the kit uses them |

`tests/rules.test.mjs` fails when a template uses the star.

## Pictures and films we made ourselves

They are path traced in Blender 4.5 from `art/scenes.py` and `art/films.py`. No picture model took part. Every file has a record beside it with the scene, the settings, the time it took and its rights.

| Film | What it does | Where it plays |
|---|---|---|
| `orbit` | The pearl goes once around the ring | First screen of the kit and of the company |
| `through`, `through-tall` | The ring opens and lets you pass | First screen of the kit, moved by scrolling |
| `day`, `day-tall` | One day of window light on a porcelain disc | The private office, moved by scrolling |
| `sun` | Sun travels through a clear lens | The founder's page |

## Two things to know before you protect it

- **The star pictures come from an image model.** In many places copyright may not cover them. The drawn mark is the thing to protect, as a trademark. A lawyer has to confirm this.
- **The identity board shows a registered sign.** We found no registration on record, so it is left out everywhere.
