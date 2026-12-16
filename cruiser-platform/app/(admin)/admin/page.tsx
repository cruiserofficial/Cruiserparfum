import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {
  ShoppingCart, Users, Wallet, Clock, ArrowUpRight, AlertTriangle, Package, Plus, Tag, Settings,
} from 'lucide-react'
import { desc, eq, inArray, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { orders, orderItems, users, products } from '@/lib/db/schema'
import { formatPrice, formatDate } from '@/lib/utils'
import { RevenueChart } from '@/components/admin/RevenueChart'

export const metadata: Metadata = { title: 'Dashboard' }
export const dynamic = 'force-dynamic'

const STATUS: Record<string, { label: string; cls: string; dot: string }> = {
  pending: { label: 'Menunggu', cls: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  processing: { label: 'Diproses', cls: 'bg-blue-50 text-blue-700 ring-blue-200', dot: 'bg-blue-500' },
  shipped: { label: 'Dikirim', cls: 'bg-violet-50 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
  delivered: { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
}

const DAYS = 14
const LOW_STOCK = 10

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10)
}

async function getDashboardData() {
  try {
    const db = await getDb()

    const allOrders = await db
      .select({
        id: orders.id,
        total: orders.total,
        status: orders.status,
        createdAt: orders.createdAt,
        paymentConfirmedAt: orders.paymentConfirmedAt,
      })
      .from(orders)

    const [customerRow] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.role, 'customer'))

    const productRows = await db
      .select({ id: products.id, name: products.name, stock: products.stock, imagesJson: products.imagesJson, isActive: products.isActive })
      .from(products)

    const recent = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6)
    const recentItems = recent.length
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, recent.map((o) => o.id)))
      : []

    const paidIds = allOrders.filter((o) => o.paymentConfirmedAt && o.status !== 'cancelled').map((o) => o.id)
    const soldRows = paidIds.length
      ? await db
          .select({ productId: orderItems.productId, name: orderItems.name, qty: sql<number>`sum(${orderItems.quantity})`, revenue: sql<number>`sum(${orderItems.quantity} * ${orderItems.price})` })
          .from(orderItems)
          .where(inArray(orderItems.orderId, paidIds))
          .groupBy(orderItems.productId, orderItems.name)
      : []

    // Revenue per day for the last DAYS days (paid orders only)
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const series = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(today)
      d.setUTCDate(d.getUTCDate() - (DAYS - 1 - i))
      return { key: dayKey(d), date: d.toISOString(), revenue: 0, orders: 0 }
    })
    const byKey = new Map(series.map((s) => [s.key, s]))
    const periodStart = new Date(today)
    periodStart.setUTCDate(periodStart.getUTCDate() - (DAYS - 1))
    const prevStart = new Date(periodStart)
    prevStart.setUTCDate(prevStart.getUTCDate() - DAYS)

    let revenue = 0
    let revenueNow = 0
    let revenuePrev = 0
    let ordersNow = 0
    let ordersPrev = 0
    for (const o of allOrders) {
      const created = new Date(o.createdAt)
      const paid = !!o.paymentConfirmedAt && o.status !== 'cancelled'
      if (created >= periodStart) ordersNow++
      else if (created >= prevStart) ordersPrev++
      if (!paid) continue
      revenue += o.total
      if (created >= periodStart) revenueNow += o.total
      else if (created >= prevStart) revenuePrev += o.total
      const bucket = byKey.get(dayKey(created))
      if (bucket) {
        bucket.revenue += o.total
        bucket.orders++
      }
    }

    const statusCounts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, 0])) as Record<string, number>
    for (const o of allOrders) statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1

    const imageOf = (json: string) => {
      try {
        const arr = JSON.parse(json) as Array<{ url?: string } | string>
        const first = arr[0]
        return typeof first === 'string' ? first : first?.url ?? null
      } catch {
        return null
      }
    }

    return {
      revenue,
      revenueNow,
      revenuePrev,
      ordersNow,
      ordersPrev,
      orderCount: allOrders.length,
      pendingCount: statusCounts.pending ?? 0,
      customerCount: Number(customerRow?.count ?? 0),
      statusCounts,
      series,
      recent: recent.map((o) => ({ ...o, items: recentItems.filter((i) => i.orderId === o.id) })),
      lowStock: productRows
        .filter((p) => p.isActive && p.stock <= LOW_STOCK)
        .sort((a, b) => a.stock - b.stock)
        .map((p) => ({ ...p, image: imageOf(p.imagesJson) })),
      topProducts: soldRows
        .map((r) => ({ ...r, qty: Number(r.qty), revenue: Number(r.revenue), image: imageOf(productRows.find((p) => p.id === r.productId)?.imagesJson ?? '[]') }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5),
    }
  } catch (e) {
    console.error('Dashboard data error:', e)
    return null
  }
}

function Delta({ now, prev }: { now: number; prev: number }) {
  if (prev === 0) return <span className="font-sans text-[11px] text-cream/45">{DAYS} hari terakhir</span>
  const pct = Math.round(((now - prev) / prev) * 100)
  const up = pct >= 0
  return (
    <span className="font-sans text-[11px] text-cream/55">
      <span className={up ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
        {up ? '▲' : '▼'} {Math.abs(pct)}%
      </span>{' '}
      vs {DAYS} hari sebelumnya
    </span>
  )
}

export default async function AdminDashboard() {
  const data = await getDashboardData()

  if (!data) {
    return (
      <div className="card p-10 text-center">
        <AlertTriangle className="mx-auto mb-3 text-amber-600" />
        <p className="font-sans text-sm text-cream">Data dashboard gagal dimuat.</p>
        <p className="font-sans text-xs text-cream/55 mt-1">Cek koneksi database lalu muat ulang halaman.</p>
      </div>
    )
  }

  const hour = new Date().getUTCHours() + 7
  const greeting = hour % 24 < 11 ? 'Selamat pagi' : hour % 24 < 15 ? 'Selamat siang' : hour % 24 < 19 ? 'Selamat sore' : 'Selamat malam'

  const stats = [
    { label: 'Total Omzet', value: formatPrice(data.revenue), icon: Wallet, foot: <Delta now={data.revenueNow} prev={data.revenuePrev} /> },
    { label: 'Total Pesanan', value: data.orderCount.toLocaleString('id-ID'), icon: ShoppingCart, foot: <Delta now={data.ordersNow} prev={data.ordersPrev} /> },
    {
      label: 'Perlu Diproses',
      value: data.pendingCount.toLocaleString('id-ID'),
      icon: Clock,
      highlight: data.pendingCount > 0,
      foot: (
        <Link href="/admin/orders" className="font-sans text-[11px] text-gold hover:underline">
          Buka pesanan →
        </Link>
      ),
    },
    { label: 'Pelanggan', value: data.customerCount.toLocaleString('id-ID'), icon: Users, foot: <span className="font-sans text-[11px] text-cream/45">Akun terdaftar</span> },
  ]

  const totalStatus = Object.values(data.statusCounts).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-cream">{greeting} 👋</h1>
          <p className="font-sans text-sm text-cream/55 mt-1">Ini ringkasan performa toko CRUISER hari ini.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="btn-ink !px-4 !py-2.5 text-xs inline-flex items-center gap-1.5">
            <Plus size={14} /> Tambah Produk
          </Link>
          <Link href="/admin/coupons" className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-obsidian-3 px-4 py-2.5 font-sans text-xs text-cream/75 hover:border-cream/30 hover:text-cream transition-colors">
            <Tag size={14} /> Buat Kupon
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, foot, highlight }) => (
          <div
            key={label}
            className={`card relative overflow-hidden p-4 sm:p-5 transition-shadow hover:shadow-card-hover ${highlight ? 'ring-1 ring-gold/40' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-sans text-xs text-cream/55">{label}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${highlight ? 'bg-gold text-ink' : 'bg-gold/10 text-gold'}`}>
                <Icon size={17} />
              </span>
            </div>
            <p className="mt-2 font-sans text-xl sm:text-2xl font-semibold tracking-tight text-cream tabular-nums">{value}</p>
            <div className="mt-2">{foot}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Revenue chart */}
        <div className="card p-5 sm:p-6 xl:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-sans text-sm font-semibold text-cream">Omzet {DAYS} hari terakhir</h2>
              <p className="font-sans text-xs text-cream/55 mt-0.5">Dari pesanan yang sudah dibayar</p>
            </div>
            <p className="font-sans text-lg font-semibold text-cream tabular-nums">{formatPrice(data.revenueNow)}</p>
          </div>
          <RevenueChart data={data.series} />
        </div>

        {/* Status breakdown */}
        <div className="card p-5 sm:p-6">
          <h2 className="font-sans text-sm font-semibold text-cream">Status pesanan</h2>
          <p className="font-sans text-xs text-cream/55 mt-0.5 mb-5">{totalStatus} pesanan total</p>
          <div className="space-y-4">
            {Object.entries(STATUS).map(([key, s]) => {
              const n = data.statusCounts[key] ?? 0
              const pct = totalStatus ? (n / totalStatus) * 100 : 0
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-center justify-between font-sans text-xs">
                    <span className="flex items-center gap-2 text-cream/75">
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                    <span className="tabular-nums text-cream">{n}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-obsidian-4/70">
                    <div className="h-full rounded-full bg-cream/70" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent orders */}
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-cream/[0.06]">
            <h2 className="font-sans text-sm font-semibold text-cream">Pesanan terbaru</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 font-sans text-xs text-cream/55 hover:text-gold transition-colors">
              Lihat semua <ArrowUpRight size={13} />
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <ShoppingCart size={28} className="mb-3 text-cream/25" />
              <p className="font-sans text-sm text-cream/60">Belum ada pesanan</p>
              <p className="font-sans text-xs text-cream/45 mt-1">Pesanan akan muncul di sini saat ada transaksi</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr>
                    {['Pesanan', 'Pelanggan', 'Status', 'Total'].map((h, i) => (
                      <th key={h} className={`px-5 sm:px-6 py-2.5 font-sans uppercase tracking-wider ${i === 3 ? 'text-right' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream/[0.06]">
                  {data.recent.map((o) => {
                    const s = STATUS[o.status] ?? STATUS.pending
                    return (
                      <tr key={o.id} className="transition-colors">
                        <td className="px-5 sm:px-6 py-3">
                          <Link href="/admin/orders" className="font-sans text-xs font-medium text-cream hover:text-gold">{o.number}</Link>
                          <p className="font-sans text-[11px] text-cream/45">{formatDate(o.createdAt)}</p>
                        </td>
                        <td className="px-5 sm:px-6 py-3">
                          <p className="font-sans text-xs text-cream">{o.recipient}</p>
                          <p className="max-w-[220px] truncate font-sans text-[11px] text-cream/45">
                            {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                          </p>
                        </td>
                        <td className="px-5 sm:px-6 py-3">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-sans text-[11px] font-medium ring-1 ring-inset ${s.cls}`}>{s.label}</span>
                        </td>
                        <td className="px-5 sm:px-6 py-3 text-right font-sans text-xs font-medium text-cream tabular-nums">{formatPrice(o.total)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Top products */}
          <div className="card p-5 sm:p-6">
            <h2 className="font-sans text-sm font-semibold text-cream mb-4">Produk terlaris</h2>
            {data.topProducts.length === 0 ? (
              <p className="font-sans text-xs text-cream/50">Belum ada penjualan.</p>
            ) : (
              <ul className="space-y-3">
                {data.topProducts.map((p, i) => (
                  <li key={p.productId} className="flex items-center gap-3">
                    <span className="w-4 font-sans text-xs text-cream/40 tabular-nums">{i + 1}</span>
                    <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-obsidian-2">
                      {p.image && <Image src={p.image} alt={p.name} fill className="object-cover" sizes="40px" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-xs font-medium text-cream">{p.name}</p>
                      <p className="font-sans text-[11px] text-cream/50">{p.qty} terjual</p>
                    </div>
                    <p className="font-sans text-xs text-cream tabular-nums">{formatPrice(p.revenue)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Low stock */}
          <div className="card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-sans text-sm font-semibold text-cream">Stok menipis</h2>
              <Link href="/admin/inventory" className="font-sans text-xs text-cream/55 hover:text-gold">Kelola</Link>
            </div>
            {data.lowStock.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 font-sans text-xs text-emerald-700">
                <Package size={14} /> Semua stok aman (di atas {LOW_STOCK}).
              </div>
            ) : (
              <ul className="space-y-2.5">
                {data.lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 font-sans text-xs">
                    <span className="flex items-center gap-2 text-cream">
                      <AlertTriangle size={13} className={p.stock === 0 ? 'text-red-600' : 'text-amber-600'} />
                      {p.name}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 font-medium ${p.stock === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {p.stock === 0 ? 'Habis' : `Sisa ${p.stock}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link href="/admin/settings" className="card flex items-center gap-3 p-4 hover:shadow-card-hover transition-shadow">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian-2 text-cream/60"><Settings size={16} /></span>
            <div className="flex-1">
              <p className="font-sans text-xs font-medium text-cream">Pengaturan toko</p>
              <p className="font-sans text-[11px] text-cream/50">Pembayaran, pengiriman, mode toko</p>
            </div>
            <ArrowUpRight size={14} className="text-cream/40" />
          </Link>
        </div>
      </div>
    </div>
  )
}
