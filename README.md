# shellskin

Unofficial skins for the Claude desktop app: five looks and a pixel crab in the style of Clawd that acts out what Claude is doing.

Every background is a still picture: no animation and no blur, except the Glass skin, where frosted glass is the point. The app draws a still background once, so the skins cost almost nothing while you work. The crab lives in the row that shows while a turn runs, so it moves only while Claude works.

## Skins

| Command | Skin |
| --- | --- |
| `/skin 1` | Night: deep blue sky with stars |
| `/skin 2` | Aero: clear sky, sun rays, glossy hills (light) |
| `/skin 3` | Matrix: green glyph rain, monospace text |
| `/skin 4` | DirectHeader: flat navy and steel blue |
| `/skin 5` | Glass: dark frosted glass on graphite |
| `/skin off` | The app's own look |

Your pick is remembered across sessions.

## The crab

| Claude is | The crab |
| --- | --- |
| thinking | looks up, three dots light in turn |
| using tools | hammers a red button, sparks fly |
| writing the answer | taps a little keyboard |
| waiting | bobs and blinks |

Frame by frame, like a sprite sheet, on a drawing a few kilobytes big.

### Crab size

The crab is 56 px tall by default, anything from 24 to 160:

- `/skin crab 96` in a chat sets it at once and remembers it;
- or the `Crab size` field of the plugin's settings (`/config` in a terminal, or `pluginConfigs.shellskin.crabSize` in `~/.claude/settings.json`).

A size set with `/skin crab` wins over the settings field.

## Install

At the prompt of a terminal session:

```
/plugin install shellskin --marketplace Fogerqwak/shellskin
```

From a shell:

```
claude plugin install shellskin --marketplace Fogerqwak/shellskin
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `Fogerqwak/shellskin`, then Add plugin.

## Where it works

The skin is a Claude Code plugin and the app does the drawing, so it works wherever the Claude desktop app runs: macOS, Windows and Linux builds. Skins also show in the mobile app; the crab shows on desktop only. The terminal keeps its own look.

Clawd is a trademark of Anthropic, PBC. This crab is fan art drawn from scratch. The project is not made by, affiliated with or endorsed by Anthropic.

## Files

- `hooks/looks.ts`: colors and backgrounds of each skin
- `hooks/crab.ts`: the crab and its four scenes
- `hooks/register.tsx`: the `/skin` command and the drawing hooks
- `hooks/make-colors.js`: palette builder from the Claude Code plugin authoring kit, unchanged
