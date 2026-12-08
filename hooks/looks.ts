import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Every scene is still: no CSS animation, no SVG filters. The desktop app
// rasterizes a still scene once, so a look costs nothing while you work.

const SVG_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'

// Seeded so every load draws the same sky.
function random(seed: number): () => number {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

// 1 Night: deep blue sky, a few hundred stars of uneven size, faint horizon light.
function nightScene(): string {
  const rnd = random(11)
  let stars = ''
  for (let i = 0; i < 260; i++) {
    const x = (rnd() * 1600).toFixed(0)
    const y = (Math.pow(rnd(), 1.6) * 900).toFixed(0)
    const r = (0.4 + Math.pow(rnd(), 3) * 1.4).toFixed(2)
    const o = (0.25 + rnd() * 0.65).toFixed(2)
    stars += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`
  }
  return `${SVG_OPEN}
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050b"/><stop offset="0.7" stop-color="#081022"/><stop offset="1" stop-color="#0f1a33"/></linearGradient>
<radialGradient id="horizon" cx="0.5" cy="1" r="0.7"><stop offset="0" stop-color="#2a4a8a" stop-opacity="0.35"/><stop offset="1" stop-color="#2a4a8a" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#horizon)"/>
<g fill="#e8eeff">${stars}</g>
</svg>`
}

// 2 Aero: clear sky, a soft sun bloom, long light rays and two glossy hills.
const AERO_SCENE = `${SVG_OPEN}
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4f0"/><stop offset="0.55" stop-color="#b9e2fb"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient>
<radialGradient id="sun" cx="0.82" cy="0.12" r="0.45"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.25" stop-color="#ffffff" stop-opacity="0.4"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<linearGradient id="ray" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdc9a"/><stop offset="1" stop-color="#3fa45a"/></linearGradient>
<linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7bd36b"/><stop offset="1" stop-color="#2c8a3e"/></linearGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#sun)"/>
<g fill="url(#ray)">
<path d="M1310 120 L380 1000 L560 1000 Z"/><path d="M1310 120 L760 1000 L880 1000 Z"/><path d="M1310 120 L1080 1000 L1150 1000 Z"/>
</g>
<path d="M-50 860 C 300 740, 700 760, 1000 830 S 1500 900, 1650 840 L 1650 1000 L -50 1000 Z" fill="url(#hillBack)"/>
<path d="M-50 930 C 400 820, 900 860, 1250 900 S 1550 950, 1650 910 L 1650 1000 L -50 1000 Z" fill="url(#hillFront)"/>
<path d="M-50 930 C 400 820, 900 860, 1250 900 S 1550 950, 1650 910 L 1650 940 C 1500 970, 1300 925, 1000 905 S 300 870, -50 960 Z" fill="url(#gloss)"/>
</svg>`

// 3 Matrix: glyph columns in three depths, each with a bright head.
// One glyph per tspan, stacked by dy, so they stay upright in every renderer.
function matrixScene(): string {
  const glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜ012345789'
  const rnd = random(7)
  const layers = [
    { size: 13, step: 22, opacity: 0.25 },
    { size: 18, step: 38, opacity: 0.5 },
    { size: 26, step: 80, opacity: 0.9 },
  ]
  const pick = () => glyphs[Math.floor(rnd() * glyphs.length)]
  let columns = ''
  for (const layer of layers) {
    let group = ''
    for (let x = layer.step / 2; x < 1600; x += layer.step) {
      if (rnd() < 0.4) continue
      const length = 5 + Math.floor(rnd() * 14)
      const top = Math.floor(rnd() * 1000) - 300
      let body = `<tspan x="${x}" y="${top}">${pick()}</tspan>`
      for (let i = 1; i < length; i++) body += `<tspan x="${x}" dy="1.15em">${pick()}</tspan>`
      group += `<text fill="url(#fade)">${body}</text><text fill="#eafff0" x="${x}" y="${top}" dy="${(length * 1.15).toFixed(2)}em">${pick()}</text>`
    }
    columns += `<g font-size="${layer.size}" opacity="${layer.opacity}" text-anchor="middle">${group}</g>`
  }
  return `${SVG_OPEN}
<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a4d24" stop-opacity="0"/><stop offset="0.75" stop-color="#1fbf5a"/><stop offset="1" stop-color="#7dffa8"/></linearGradient></defs>
<rect width="1600" height="1000" fill="#010603"/>
<g font-family="monospace">${columns}</g>
</svg>`
}

// 5 Glass: graphite with two soft white light pools for the frost to catch.
const GLASS_SCENE = `${SVG_OPEN}
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16161c"/><stop offset="1" stop-color="#060609"/></linearGradient>
<radialGradient id="l1" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<radialGradient id="l2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#bg)"/>
<ellipse cx="300" cy="150" rx="700" ry="480" fill="url(#l1)"/>
<ellipse cx="1350" cy="850" rx="620" ry="420" fill="url(#l2)"/>
</svg>`

export const SCENES: Record<string, string> = {
  night: nightScene(),
  aero: AERO_SCENE,
  matrix: matrixScene(),
  glass: GLASS_SCENE,
}

type Look = { name: string; args: ThemeSetArgs; problems: string[] }

function look(name: string, colors: ReturnType<typeof makeColors>, rest: Omit<ThemeSetArgs, 'colors'>): Look {
  return { name, args: { colors: colors.theme, ...rest }, problems: colors.problems }
}

export const LOOKS: Record<string, Look> = {
  '1': look('Night', makeColors({
    label: 'Night',
    only: 'dark',
    roles: { accent: '#7aa2ff', danger: '#ff6b81', success: '#7be495', warning: '#f5c25b', pro: '#b49bff' },
    dark: { gray: { anchors: {
      'surface-0': '#070b16', 'surface-1': '#0c1222', 'surface-2': '#111829', 'surface-3': '#151d31',
      'text-primary': '#eef3ff', 'text-secondary': '#c3cde6', 'text-muted': '#97a3c2',
    } } },
  }), { backdrop: { scene: 'night', glass: { blur: 0, tint: '#070b16', opacity: 0.78 } } }),

  '2': look('Aero', makeColors({
    label: 'Aero',
    only: 'light',
    roles: { accent: '#0a84c6', danger: '#c8323f', success: '#2f8f4e', warning: '#b06d00', pro: '#6a4fc2' },
    light: { gray: { anchors: {
      'surface-0': '#e4f1fa', 'surface-1': '#eef7fd', 'surface-2': '#f7fbfe', 'surface-3': '#f7fbfe',
      'text-primary': '#0d2233', 'text-secondary': '#2c4a60', 'text-muted': '#4a6578',
    } } },
  }), { backdrop: { scene: 'aero', glass: { blur: 0, tint: '#f2f9fe', opacity: 0.74 } } }),

  '3': look('Matrix', makeColors({
    label: 'Matrix',
    only: 'dark',
    roles: { accent: '#39ff7a', danger: '#ff5f56', success: '#7dff9e', warning: '#e6d35a', pro: '#5ee6c8' },
    dark: { gray: { anchors: {
      'surface-0': '#020805', 'surface-1': '#04100a', 'surface-2': '#06160d', 'surface-3': '#081a10',
      'text-primary': '#d9ffe4', 'text-secondary': '#9ef0b8', 'text-muted': '#6fc890',
    } } },
  }), {
    backdrop: { scene: 'matrix', glass: { blur: 0, tint: '#020805', opacity: 0.84 } },
    style: { Text: { fontFamily: ['mono'] }, Heading: { fontFamily: ['mono'], color: '#7dff9e' } },
  }),

  '4': look('DirectHeader', makeColors({
    label: 'DirectHeader',
    only: 'dark',
    roles: { accent: '#6699d1', danger: '#ff5a5a', success: '#34d399', warning: '#eab308', pro: '#9cc3ff' },
    dark: { gray: { anchors: {
      'surface-0': '#060a13', 'surface-1': '#0a1020', 'surface-2': '#0c1322', 'surface-3': '#131b2c',
      'text-primary': '#f3f6fb', 'text-secondary': '#aeb8c9', 'text-muted': '#8b95a8',
    } } },
  }), { backdrop: { color: '#060a13' } }),

  '5': look('Glass', makeColors({
    label: 'Glass',
    only: 'dark',
    roles: { accent: '#0a84ff', danger: '#ff453a', success: '#30d158', warning: '#ff9f0a', pro: '#bf5af2' },
    dark: { gray: { anchors: {
      'surface-0': '#0b0b10', 'surface-1': '#141419', 'surface-2': '#1c1c22', 'surface-3': '#212128',
      'text-primary': '#f5f5f7', 'text-secondary': '#c7c7cc', 'text-muted': '#9a9aa2',
    } } },
  }), {
    // The one look with blur: frosted glass is the point of it.
    backdrop: { scene: 'glass', glass: { blur: 20, tint: '#101016', opacity: 0.6 } },
    style: {
      Text: { fontFamily: ['sans'] },
      UserMessage: { backgroundColor: '#2c2c34e6', color: '#f5f5f7', borderColor: '#ffffff26', borderWidth: 1, radius: 18, paddingX: 14, paddingY: 10 },
      AssistantMessage: { backgroundColor: '#1c1c22e6', color: '#f5f5f7', radius: 18, padding: 14, borderColor: '#ffffff1f', borderWidth: 1, shadow: { y: 4, blur: 16, color: '#00000066' } },
      ToolUse: { backgroundColor: '#1c1c22d9', color: '#c7c7cc', radius: 12, paddingX: 8 },
    },
  }),
}
