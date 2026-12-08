// A pixel crab in the style of Clawd, drawn from scratch, that acts out what the
// turn is doing. Clawd is a trademark of Anthropic; this is fan art, not affiliated.
//
// Every animation is frame swapping (steps), like a sprite sheet, on a tiny SVG
// that only exists while a turn runs. The first frame of each scene is its
// resting pose, for people who asked for reduced motion.

const CELL = 4
const COLS = 24
const ROWS = 13
const ORANGE = '#d77757'
const INK = '#1b1b1f'

type Pixels = Array<[number, number, number?, number?]> // col, row, width, height

function rects(pixels: Pixels, fill: string): string {
  return pixels
    .map(([c, r, w = 1, h = 1]) => `<rect x="${c * CELL}" y="${r * CELL}" width="${w * CELL}" height="${h * CELL}" fill="${fill}"/>`)
    .join('')
}

// The crab, without its right arm, so a scene can give it a hammer.
function body(eyeRow = 3, eyeHeight = 2, leftArmRow = 4): string {
  return rects([[3, 2, 10, 5], [1, leftArmRow, 2, 2], [4, 7, 1, 2], [6, 7, 1, 2], [9, 7, 1, 2], [11, 7, 1, 2]], ORANGE)
    + rects([[5, eyeRow, 1, eyeHeight], [10, eyeRow, 1, eyeHeight]], INK)
}
function rightArm(row = 4): string {
  return rects([[13, row, 2, 2]], ORANGE)
}
const RIGHT_ARM = rightArm()
const UP = 'transform="translate(0 -4)"' // one pixel up

// Frame classes: .fN shows on its slot of an N-frame loop.
function frames(name: string, count: number, seconds: number): string {
  let css = ''
  for (let i = 0; i < count; i++) {
    const from = ((i / count) * 100).toFixed(2)
    const to = (((i + 1) / count) * 100).toFixed(2)
    const shown = i === 0 ? `0% { opacity: 1; } ${to}% { opacity: 0; }` : `0% { opacity: 0; } ${from}% { opacity: 1; } ${to}% { opacity: 0; }`
    css += `.${name}${i} { animation: ${name}${i} ${seconds}s steps(1, end) infinite;${i === 0 ? '' : ' opacity: 0;'} }`
    css += `@keyframes ${name}${i} { ${shown} 100% { opacity: 0; } }`
  }
  return css
}

function svg(css: string, content: string, alt: string): { svg: string; alt: string } {
  return {
    alt,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COLS * CELL} ${ROWS * CELL}" width="${COLS * CELL}" height="${ROWS * CELL}" shape-rendering="crispEdges"><style>${css}</style><g transform="translate(0 ${CELL})">${content}</g></svg>`,
  }
}

// Tool use: hammer up, hammer down on the red button, sparks.
const HAMMER = svg(
  frames('h', 2, 0.6),
  `<g class="h0"><g ${UP}>${body()}${rects([[13, 4, 2, 1]], ORANGE)}${rects([[15, 1, 1, 5]], '#8a5a3c')}${rects([[14, 0, 3, 2]], '#8b93a1')}</g>`
    + `${rects([[18, 8, 4, 2]], '#e5484d')}${rects([[19, 8, 2, 1]], '#ff8a8e')}</g>`
    + `<g class="h1">${body()}${rects([[13, 5, 2, 1]], ORANGE)}${rects([[15, 6, 4, 1]], '#8a5a3c')}${rects([[19, 5, 2, 3]], '#8b93a1')}`
    + `${rects([[18, 9, 4, 1]], '#e5484d')}${rects([[17, 4], [22, 4], [16, 6], [23, 6]], '#ffd166')}</g>`
    + rects([[17, 10, 6, 1]], '#3a1d1d'),
  'Crab hammering a button',
)

// Thinking: eyes up, claw on chin, three dots light up in turn.
const THINK = svg(
  frames('t', 4, 1.6),
  `${body(3, 1)}${rightArm(3)}`
    + `<g class="t0"></g>`
    + `<g class="t1">${rects([[17, 3]], '#c9c9d1')}</g>`
    + `<g class="t2">${rects([[17, 3], [19, 2]], '#c9c9d1')}</g>`
    + `<g class="t3">${rects([[17, 3], [19, 2], [21, 1]], '#c9c9d1')}</g>`,
  'Crab thinking',
)

// Responding: taps a little keyboard, one claw then the other, keys light up.
const TYPE = svg(
  frames('k', 2, 0.32),
  rects([[0, 10, 17, 2]], '#3a3d44')
    + `<g class="k0">${body(3, 2, 6)}${rightArm(4)}${rects([[2, 10]], '#9aa0aa')}</g>`
    + `<g class="k1">${body(3, 2, 4)}${rightArm(6)}${rects([[14, 10]], '#9aa0aa')}</g>`,
  'Crab typing',
)

// Waiting: a slow bob and a blink.
const IDLE = svg(
  frames('i', 6, 3),
  `<g class="i0">${body()}${RIGHT_ARM}</g><g class="i1">${body()}${RIGHT_ARM}</g>`
    + `<g class="i2"><g ${UP}>${body()}${RIGHT_ARM}</g></g><g class="i3">${body()}${RIGHT_ARM}</g>`
    + `<g class="i4">${body(4, 1)}${RIGHT_ARM}</g><g class="i5">${body()}${RIGHT_ARM}</g>`,
  'Crab waiting',
)

export function crabFor(mode: string): { svg: string; alt: string } {
  if (mode === 'tool-use' || mode === 'tool-input') return HAMMER
  if (mode === 'thinking') return THINK
  if (mode === 'responding') return TYPE
  return IDLE
}
