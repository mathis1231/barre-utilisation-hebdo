import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

type Weekly = { percentUsed: number; resetsAt?: string }

const KEY = 'weekly'
const WIDTH = 30
const BAR_PX = 180
const BAR_H = 6
const HEX = { success: '#4eba65', warning: '#e0a030', error: '#e5534b' } as const

function svgBar(pct: number, color: keyof typeof HEX): string {
  const r = BAR_H / 2
  const fw = pct <= 0 ? 0 : Math.max(BAR_H, (pct / 100) * BAR_PX)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BAR_PX}" height="${BAR_H}" viewBox="0 0 ${BAR_PX} ${BAR_H}">` +
    `<style>.t{fill:rgba(255,255,255,0.16)}@media (prefers-color-scheme: light){.t{fill:rgba(0,0,0,0.12)}}</style>` +
    `<rect class="t" width="${BAR_PX}" height="${BAR_H}" rx="${r}"/>` +
    (fw > 0 ? `<rect width="${fw.toFixed(1)}" height="${BAR_H}" rx="${r}" fill="${HEX[color]}"/>` : '') +
    `</svg>`
  )
}

function pickWeekly(limits: SessionRateLimit[]): Weekly | undefined {
  const w = limits.find(l => l.kind === 'seven_day')
  return w ? { percentUsed: w.percentUsed, resetsAt: w.resetsAt } : undefined
}

function formatReset(iso: string | undefined, now: number): string {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!Number.isFinite(ms) || ms <= 0) return 'reset imminent'
  const h = Math.floor(ms / 3_600_000)
  const d = Math.floor(h / 24)
  return d > 0 ? `reset dans ${d} j ${h % 24} h` : `reset dans ${h} h`
}

async function save($: EngineInterface, w: Weekly | undefined) {
  if (!w) return
  await $.store.set(KEY, w)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await save($, pickWeekly((await $.session.usage()).rateLimits))
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await save($, pickWeekly(e.rateLimits))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const w = (await $.store.get(KEY)) as Weekly | undefined

    if (!w) {
      return (
        <Box>
          <Text size="caption" dimColor>Semaine Claude : en attente de la première mesure…</Text>
        </Box>
      )
    }

    const pct = Math.max(0, Math.min(100, w.percentUsed))
    const filled = Math.round((pct / 100) * WIDTH)
    const color = pct >= 90 ? 'error' : pct >= 70 ? 'warning' : 'success'
    const now = await $.clock.now()
    const Svg = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e).Svg : undefined

    const bar = Svg ? (
        <Svg source={svgBar(pct, color)} alt={`${w.percentUsed} % de la semaine utilisé`} width={BAR_PX} height={BAR_H} />
      ) : (
        <Box flexDirection="row">
          <Text size="caption" mono backgroundColor={color}>{' '.repeat(filled)}</Text>
          <Text size="caption" mono backgroundColor="subtle">{' '.repeat(WIDTH - filled)}</Text>
        </Box>
      )

    return (
      <Box flexDirection="row" alignItems="center" columnGap="lg">
        <Box flexDirection="row" alignItems="center" columnGap="xs">
          <Text size="caption" dimColor>Semaine</Text>
          {bar}
          <Text size="caption" color={color}>{`${w.percentUsed}%`}</Text>
        </Box>
        <Text size="caption" dimColor>{formatReset(w.resetsAt, now)}</Text>
      </Box>
    )
  })
}
