import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import App from './App'
import { money, percent, signedMoney } from './lib/format'
vi.mock('./lib/fundData', () => {
  const snapshots = [
    { date: '2026-01-05', totalValue: 2_000 },
    { date: '2026-01-06', totalValue: 2_200 },
    { date: '2026-01-07', totalValue: 2_000 },
  ]
  return {
    snapshots,
    rawSnapshots: snapshots,
    ACCOUNT_BASE_CAPITAL: 2_000,
    fundCashFlows: [
      { date: '2026-01-06', amount: 1_100 },
      { date: '2026-01-07', amount: 1_000 },
    ],
  }
})

it('页面展示持有份额、每笔赚到的钱和收益率，取钱的收益留空', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html).toContain('持有 2,000 份')
  expect(html).toContain('收益</th>')
  expect(html).toContain('收益率</th>')
  expect(html).toContain(`<td>${signedMoney.format(0.11)}</td>`)
  expect(html).toContain(`<td>${percent.format(0.0001)}</td>`)
  expect(html).toContain('总份额不变')
})

it('主数字区写明本金和收益率，结算收益按涨跌上色', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html).toContain(`本金 ${money.format(2_100)}`)
  expect(html).toContain(`收益率 ${percent.format(0.11 / 2_100)}`)
  expect(html).toContain(`<span class="delta delta--up">结算收益 ${signedMoney.format(0.11)}</span>`)
})

it('资金流水最新的一笔排在最上面', () => {
  const html = renderToStaticMarkup(<App />)

  expect(html.indexOf('<td>26/01/07</td>')).toBeGreaterThan(-1)
  expect(html.indexOf('<td>26/01/07</td>')).toBeLessThan(html.indexOf('<td>26/01/06</td>'))
})
