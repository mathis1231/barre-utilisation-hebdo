import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'weekly-usage-bar',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 3, bodyColumns: 100, scroll: { offset: 0, bodyRows: 1 }, view: {} },
} as const

function fakeStore(on: any) {
  const kv = new Map<string, unknown>()
  on('store.set', (_: unknown, e: any) => (kv.set(e.key, e.value), { value: undefined }))
  on('clock.now', () => ({ value: Date.parse('2026-11-30T12:00:00Z') }))
  on('store.get', (_: unknown, e: any) => ({ value: kv.get(e.key) }))
}

test('la bande affiche le pourcentage hebdomadaire mesuré', async ($, on) => {
  fakeStore(on)
  on('session.measure', (_, e) => ({ changed: e.changed }))
  await $.session.measure({
    context: { window: 200000 } as never,
    rateLimits: [
      { kind: 'five_hour', percentUsed: 12 },
      { kind: 'seven_day', percentUsed: 42.5, resetsAt: '2026-12-02T15:00:00Z' },
    ],
    changed: ['rateLimits'],
  })
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /42\.5%/ }))?.text).toBe('42.5%')
    expect((await ui.find({ type: 'Text', text: /objectif/ })) === undefined).toBe(true)
    const svg = await ui.find({ type: 'Svg' })
    expect(svg !== undefined).toBe(surface === 'desktop' || surface === 'mobile')
    await ui.unmount()
  }
})

test('sans mesure, la bande attend', async ($, on) => {
  fakeStore(on)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /attente/ })) !== undefined).toBe(true)
  await ui.unmount()
})
