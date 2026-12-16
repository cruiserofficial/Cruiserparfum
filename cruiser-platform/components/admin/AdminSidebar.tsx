'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard, Package, ShoppingCart, Users, Image as ImageIcon,
  Tag, Star, BarChart3, Settings, LogOut, Boxes, Menu, X, ExternalLink, ChevronRight,
} from 'lucide-react'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'

type NavItem = { href: string; icon: typeof LayoutDashboard; label: string; badge?: 'pending' }

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Ringkasan',
    items: [
      { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/admin/analytics', icon: BarChart3, label: 'Analitik' },
    ],
  },
  {
    title: 'Penjualan',
    items: [
      { href: '/admin/orders', icon: ShoppingCart, label: 'Pesanan', badge: 'pending' },
      { href: '/admin/customers', icon: Users, label: 'Pelanggan' },
      { href: '/admin/reviews', icon: Star, label: 'Ulasan' },
    ],
  },
  {
    title: 'Katalog',
    items: [
      { href: '/admin/products', icon: Package, label: 'Produk' },
      { href: '/admin/inventory', icon: Boxes, label: 'Stok' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { href: '/admin/coupons', icon: Tag, label: 'Kupon' },
      { href: '/admin/banners', icon: ImageIcon, label: 'Banner & Popup' },
    ],
  },
  {
    title: 'Sistem',
    items: [{ href: '/admin/settings', icon: Settings, label: 'Pengaturan' }],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== '/admin' && pathname.startsWith(href))
}

interface AdminUser {
  name?: string | null
  email?: string | null
}

function SidebarContent({
  pathname,
  pendingCount,
  user,
  onNavigate,
}: {
  pathname: string
  pendingCount: number
  user: AdminUser
  onNavigate?: () => void
}) {
  const initials = (user.name || user.email || 'A')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('')

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-cream/[0.06]">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-gradient font-display text-lg text-ink">
          C
        </span>
        <div className="leading-tight">
          <Link href="/admin" onClick={onNavigate} className="font-display text-base tracking-[0.25em] text-cream">
            CRUISER
          </Link>
          <p className="font-sans text-[10px] text-cream/45">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-2 font-sans text-[10px] font-medium tracking-[0.18em] uppercase text-cream/35">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, icon: Icon, label, badge }) => {
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-lg px-3 py-2 font-sans text-[13px] transition-colors duration-200',
                      active
                        ? 'bg-cream/[0.08] text-cream'
                        : 'text-cream/60 hover:bg-cream/[0.04] hover:text-cream',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-nav-active"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-gold"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <Icon size={16} className={active ? 'text-gold' : 'text-cream/45 group-hover:text-cream/80'} />
                    <span className="flex-1">{label}</span>
                    {badge === 'pending' && pendingCount > 0 && (
                      <span className="min-w-[20px] rounded-full bg-gold px-1.5 py-0.5 text-center text-[10px] font-semibold text-ink">
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-cream/[0.06] p-3 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2 font-sans text-[13px] text-cream/60 hover:bg-cream/[0.04] hover:text-cream transition-colors"
        >
          <ExternalLink size={16} className="text-cream/45" />
          Lihat Toko
        </Link>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 bg-cream/[0.04]">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gold/15 font-sans text-[11px] font-semibold text-gold">
            {initials}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate font-sans text-xs text-cream">{user.name || 'Admin'}</p>
            <p className="truncate font-sans text-[10px] text-cream/45">{user.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="rounded-md p-1.5 text-cream/45 hover:bg-cream/[0.06] hover:text-red-400 transition-colors"
            aria-label="Keluar"
            title="Keluar"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminSidebar({ pendingCount = 0, user = {} }: { pendingCount?: number; user?: AdminUser }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Hide the storefront live-chat widget inside the admin panel.
  useEffect(() => {
    document.body.dataset.admin = 'true'
    return () => {
      delete document.body.dataset.admin
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const current = ALL_ITEMS.filter((i) => isActive(pathname, i.href)).sort((a, b) => b.href.length - a.href.length)[0]
  const group = NAV_GROUPS.find((g) => g.items.includes(current as NavItem))

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="dark-section hidden lg:block fixed inset-y-0 left-0 z-40 w-64 bg-obsidian border-r border-cream/[0.06]">
        <SidebarContent pathname={pathname} pendingCount={pendingCount} user={user} />
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-cream/[0.08] bg-obsidian/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        <button
          onClick={() => setOpen(true)}
          className="lg:hidden -ml-1 rounded-lg p-2 text-cream/70 hover:bg-cream/[0.06]"
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>
        <div className="flex min-w-0 items-center gap-1.5 font-sans text-sm">
          <span className="hidden sm:inline text-cream/45">{group?.title ?? 'Admin'}</span>
          <ChevronRight size={14} className="hidden sm:inline text-cream/30" />
          <span className="truncate font-medium text-cream">{current?.label ?? 'Admin'}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {pendingCount > 0 && (
            <Link
              href="/admin/orders"
              className="hidden sm:flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 font-sans text-xs text-gold hover:bg-gold/15 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
              </span>
              {pendingCount} pesanan menunggu
            </Link>
          )}
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-obsidian-3 px-3 py-1.5 font-sans text-xs text-cream/70 hover:text-cream hover:border-cream/30 transition-colors"
          >
            <ExternalLink size={13} />
            <span className="hidden sm:inline">Lihat Toko</span>
          </Link>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="dark-section fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-obsidian lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-2 text-cream/60 hover:bg-cream/[0.06]"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
              <SidebarContent
                pathname={pathname}
                pendingCount={pendingCount}
                user={user}
                onNavigate={() => setOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
