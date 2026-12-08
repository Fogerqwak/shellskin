import type { Hook, Register } from 'claude-code'

type Engine = Parameters<Hook<'command.run'>>[0]

import { crabFor } from './crab.js'
import { LOOKS, SCENES } from './looks.js'

const USAGE = `Skins: ${Object.entries(LOOKS).map(([key, one]) => `/skin ${key} (${one.name})`).join(', ')}, /skin off. Crab size: /skin crab 24-160`

async function apply($: Engine, key: string): Promise<void> {
  const look = LOOKS[key]
  if (look === undefined) return

  const unpainted = look.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) $.ui.toast(unpainted)

  let set
  try {
    set = await $.theme.set(look.args)
  } catch (error) {
    // An older app that does not take `style`: set the look without it.
    $.ui.log(String(error))
    const { style: _style, ...plain } = look.args
    set = await $.theme.set(plain)
  }
  if (!set.isDrawn) $.ui.status(set.reason)
}

const clampSize = (n: number) => Math.min(160, Math.max(24, Math.round(n)))
const CRAB_RATIO = 96 / 52 // the crab's viewBox

export const register: Register = (on, options) => {
  // The config menu's value (userConfig crabSize), unless /skin crab set one since.
  const configured = clampSize(Number(options.crabSize ?? 56))

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'skin', description: 'Window skin: 1 Night, 2 Aero, 3 Matrix, 4 DirectHeader, 5 Glass, off; crab size: crab 24-160' })
    const saved = String((await $.store.get('skin')) ?? '1')
    await apply($, saved)
    return next(e)
  })

  on('command.run', { command: 'skin' }, async ($, e) => {
    const key = e.args.trim().toLowerCase()
    const size = key.match(/^crab\s+(\d+)$/)
    if (size) {
      const value = clampSize(Number(size[1]))
      await $.store.set('crabSize', value)
      return { text: `Crab size: ${value}px.` }
    }
    if (key === 'off') {
      await $.store.set('skin', 'off')
      await $.theme.clear()
      return { text: 'Skin off.' }
    }
    const look = LOOKS[key]
    if (look === undefined) return { text: USAGE }
    await $.store.set('skin', key)
    await apply($, key)
    return { text: `Skin: ${look.name}.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const scene = SCENES[String(e.props.scene)]
    if (scene === undefined) return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={scene} alt="Skin background" />
  })

  // The working row: the crab acts out what the turn is doing, beside the app's own words.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)
    const row = await next(e)
    const crab = crabFor(e.props.mode)
    const height = clampSize(Number((await $.store.get('crabSize')) ?? configured))
    const { Box, Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" alignItems="center" gap={8}>
        <Svg source={crab.svg} alt={crab.alt} width={Math.round(height * CRAB_RATIO)} height={height} />
        {row}
      </Box>
    )
  })
}
