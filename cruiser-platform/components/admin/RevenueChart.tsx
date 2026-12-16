'use client'

import { useState } from 'react'
import { formatPrice } from '@/lib/utils'

interface Point {
  key: string
  date: string
  revenue: number
  orders: number
}

function shortRp(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace('.', ',')} jt`
  if (n >= 1_000) return `${Math.round(n / 1_000)} rb`
  return String(n)
}

function niceMax(n: number) {
  if (n <= 0) return 100_000
  const pow = 10 ** Math.floor(Math.log10(n))
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= n) ?? 10
  return step * pow
}

/** Single-series bar chart: daily revenue. One hue, hover tooltip per bar. */
export function RevenueChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = niceMax(Math.max(...data.map((d) => d.revenue)))
  const ticks = [max, max / 2, 0]
  const fmtDay = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })

  return (
    <div>
      <div className="flex gap-3">
        {/* y-axis */}
        <div className="flex h-48 w-10 flex-shrink-0 flex-col justify-between text-right">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 font-sans text-[10px] leading-none text-cream/45 tabular-nums first:translate-y-0 last:translate-y-0">
              {shortRp(t)}
            </span>
          ))}
        </div>

        {/* plot */}
        <div className="relative h-48 flex-1">
          {ticks.map((t, i) => (
            <div
              key={t}
              className={`absolute inset-x-0 border-t ${i === ticks.length - 1 ? 'border-cream/20' : 'border-dashed border-cream/[0.08]'}`}
              style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => {
              const h = (d.revenue / max) * 100
              const active = hover === i
              return (
                <div
                  key={d.key}
                  className="relative flex h-full flex-1 cursor-default items-end justify-center"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  tabIndex={0}
                  aria-label={`${fmtDay(d.date)}: ${formatPrice(d.revenue)}, ${d.orders} pesanan`}
                >
                  {active && <div className="absolute inset-y-0 inset-x-0 rounded-md bg-cream/[0.04]" />}
                  <div
                    className={`relative w-full max-w-[28px] rounded-t-[4px] transition-colors ${active ? 'bg-gold' : 'bg-gold/75'}`}
                    style={{ height: `${Math.max(h, d.revenue > 0 ? 2 : 0)}%` }}
                  />
                  {active && (
                    <div
                      className={`pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 font-sans text-[11px] text-ivory shadow-lg ${
                        i < 3 ? 'left-0' : i > data.length - 4 ? 'right-0' : 'left-1/2 -translate-x-1/2'
                      }`}
                    >
                      <p className="text-ivory/60">{fmtDay(d.date)}</p>
                      <p className="font-semibold tabular-nums">{formatPrice(d.revenue)}</p>
                      <p className="text-ivory/60">{d.orders} pesanan dibayar</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* x-axis */}
      <div className="ml-[calc(2.5rem+0.75rem)] mt-2 flex gap-[2px]">
        {data.map((d, i) => (
          <span key={d.key} className="flex-1 text-center font-sans text-[10px] text-cream/45">
            {i % 3 === 0 || i === data.length - 1 ? fmtDay(d.date).replace(/\s\w+$/, '') : ''}
          </span>
        ))}
      </div>

      {/* table view for screen readers */}
      <table className="sr-only">
        <caption>Omzet harian</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <td>{fmtDay(d.date)}</td>
              <td>{formatPrice(d.revenue)}</td>
              <td>{d.orders} pesanan</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
