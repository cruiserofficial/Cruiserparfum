'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag,
  Menu,
  X,
  User,
  Heart,
  Search,
  LogOut,
  LayoutDashboard,
  UserCircle,
  Package,
  ChevronRight,
} from 'lucide-react'
import { useSession, signOut } from 'next-auth/react'
import { useCartStore } from '@/features/cart/cartStore'
import { cn } from '@/lib/utils'

import type { ProductLink } from '@/lib/products'

type NavLink = { href: string; label: string; highlight?: boolean }

/** Max individual scents shown in the desktop bar; the rest live under "Semua Produk". */
const MAX_SCENT_LINKS = 4

function buildNavLinks(products: ProductLink[]): NavLink[] {
  const scents = products.filter((p) => !p.isBundle)
  const bundle = products.find((p) => p.isBundle)
  return [
    { href: '/shop', label: 'Semua Produk' },
    ...scents.slice(0, MAX_SCENT_LINKS).map((p) => ({ href: `/products/${p.slug}`, label: p.name })),
    ...(bundle ? [{ href: `/products/${bundle.slug}`, label: 'Bundle Hemat', highlight: true }] : []),
  ]
}

const ANNOUNCEMENTS = [
  'Harga spesial untuk semua parfum CRUISER',
  'Bayar mudah pakai QRIS atau transfer bank',
  'Extrait De Parfum · dirancang tahan 12–24 jam',
  'Kemasan premium, siap jadi hadiah',
  '100% original langsung dari CRUISER',
]

function AnnouncementBar() {
  const items = [...ANNOUNCEMENTS, ...ANNOUNCEMENTS]
  return (
    <div className="dark-section announce-sheen relative bg-ink h-8 overflow-hidden border-b border-gold/20">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] h-full items-center">
        {items.map((text, i) => (
          <span
            key={i}
            className="flex items-center gap-6 px-6 font-sans text-[10px] tracking-[0.12em] uppercase text-cream/80 whitespace-nowrap"
          >
            <span className="announce-diamond text-gold" aria-hidden>
              ◆
            </span>
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Navbar({ products = [] }: { products?: ProductLink[] }) {
  const NAV_LINKS = buildNavLinks(products)
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { toggleCart } = useCartStore()
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0))
  const { data: session, status } = useSession()
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 40)
  }, [])

  useEffect(() => {
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (pathname.startsWith('/admin')) return null

  const isLoggedIn = status === 'authenticated' && !!session?.user
  const isAdmin = session?.user?.role === 'admin'
  const initials = session?.user?.name
    ? session.user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : session?.user?.email?.[0]?.toUpperCase() ?? '?'

  // Over the dark homepage hero the header is transparent with light text.
  const overHero = pathname === '/' && !scrolled && !mobileOpen

  const iconBtn =
    'relative w-10 h-10 rounded-full flex items-center justify-center text-cream/75 hover:text-cream hover:bg-cream/[0.06] transition-colors duration-300'

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50">
        <AnnouncementBar />

        <nav
          className={cn(
            'transition-all duration-500',
            overHero
              ? 'dark-section bg-transparent'
              : 'bg-obsidian/85 backdrop-blur-xl border-b border-cream/[0.08] shadow-[0_1px_0_rgba(0,0,0,0.02)]',
          )}
        >
          <div className="container mx-auto px-4 sm:px-6 max-w-7xl h-16 flex items-center justify-between gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className={cn(iconBtn, 'lg:hidden -ml-2')}
              aria-label="Buka menu"
            >
              <Menu size={20} />
            </button>

            {/* Logo */}
            <Link href="/" className="group lg:mr-6 absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0">
              <span className="font-logo text-[22px] tracking-[0.32em] text-cream group-hover:text-gold transition-colors duration-300">
                CRUISER
              </span>
            </Link>

            {/* Desktop nav */}
            <ul className="hidden lg:flex items-center gap-1 flex-1">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        'relative px-3.5 py-2 font-sans text-[12px] font-medium tracking-[0.08em] transition-colors duration-300',
                        'highlight' in link && link.highlight ? 'text-gold hover:text-gold-light' : active ? 'text-cream' : 'text-cream/65 hover:text-cream',
                        'after:absolute after:left-3.5 after:right-3.5 after:-bottom-0.5 after:h-px after:bg-gold after:origin-left after:transition-transform after:duration-300',
                        active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100',
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {/* Actions */}
            <div className="flex items-center gap-0.5">
              <Link href="/search" className={iconBtn} aria-label="Cari">
                <Search size={18} />
              </Link>

              <Link href="/account/wishlist" className={cn(iconBtn, 'hidden sm:flex')} aria-label="Wishlist">
                <Heart size={18} />
              </Link>

              <div className="hidden sm:block relative" ref={dropdownRef}>
                {status === 'loading' ? (
                  <div className="w-10 h-10 flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-cream/10 animate-pulse" />
                  </div>
                ) : isLoggedIn ? (
                  <button onClick={() => setUserMenuOpen((v) => !v)} className={iconBtn} aria-label="Menu akun">
                    {session.user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={session.user.image}
                        alt={session.user.name ?? ''}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-gold/40"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-gold/15 ring-1 ring-gold/40 flex items-center justify-center font-sans text-[10px] font-bold text-gold">
                        {initials}
                      </span>
                    )}
                  </button>
                ) : (
                  <Link href="/login" className={iconBtn} aria-label="Masuk">
                    <User size={18} />
                  </Link>
                )}

                <AnimatePresence>
                  {userMenuOpen && isLoggedIn && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-60 card p-1.5 z-50 text-cream"
                    >
                      <div className="px-3 py-3 border-b border-cream/[0.07] mb-1">
                        <p className="font-sans text-sm font-medium truncate">{session.user.name ?? session.user.email}</p>
                        {session.user.name && (
                          <p className="font-sans text-xs text-cream/50 truncate mt-0.5">{session.user.email}</p>
                        )}
                      </div>
                      {[
                        { href: '/account', label: 'Akun Saya', icon: UserCircle },
                        { href: '/account/orders', label: 'Pesanan Saya', icon: Package },
                        { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
                      ].map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-sans text-sm text-cream/70 hover:text-cream hover:bg-cream/[0.05] transition-colors"
                        >
                          <Icon size={15} />
                          {label}
                        </Link>
                      ))}
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-sans text-sm text-gold hover:bg-gold/[0.08] transition-colors"
                        >
                          <LayoutDashboard size={15} />
                          Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 mt-1 border-t border-cream/[0.07] rounded-b-lg font-sans text-sm text-cream/55 hover:text-red-600 transition-colors"
                      >
                        <LogOut size={15} />
                        Keluar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button onClick={toggleCart} className={iconBtn} aria-label={`Keranjang (${count} barang)`}>
                <ShoppingBag size={19} />
                <AnimatePresence>
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                      className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 bg-gold text-ink text-[10px] font-bold font-sans rounded-full flex items-center justify-center ring-2 ring-obsidian"
                    >
                      {count > 9 ? '9+' : count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="fixed inset-y-0 left-0 z-[61] w-[86%] max-w-sm bg-obsidian flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-cream/[0.08]">
                <span className="font-logo text-xl tracking-[0.3em]">CRUISER</span>
                <button onClick={() => setMobileOpen(false)} className={iconBtn} aria-label="Tutup menu">
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-5 py-4">
                <p className="eyebrow mb-3">Belanja</p>
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        'flex items-center justify-between py-3.5 border-b border-cream/[0.07] font-display text-2xl transition-colors',
                        'highlight' in link && link.highlight ? 'text-gold' : 'text-cream hover:text-gold',
                      )}
                    >
                      {link.label}
                      <ChevronRight size={18} className="text-cream/30" />
                    </Link>
                  </motion.div>
                ))}

                <p className="eyebrow mt-8 mb-3">Akun</p>
                {isLoggedIn ? (
                  <div className="flex flex-col">
                    {[
                      { href: '/account', label: 'Akun Saya', icon: UserCircle },
                      { href: '/account/orders', label: 'Pesanan Saya', icon: Package },
                      { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
                      ...(isAdmin ? [{ href: '/admin', label: 'Admin Panel', icon: LayoutDashboard }] : []),
                    ].map(({ href, label, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-3 py-3 font-sans text-sm text-cream/75 hover:text-cream"
                      >
                        <Icon size={17} className="text-gold" />
                        {label}
                      </Link>
                    ))}
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="flex items-center gap-3 py-3 font-sans text-sm text-cream/55 hover:text-red-600"
                    >
                      <LogOut size={17} />
                      Keluar
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/login" className="btn-luxury-outline px-4 py-3">
                      Masuk
                    </Link>
                    <Link href="/register" className="btn-ink px-4 py-3">
                      Daftar
                    </Link>
                  </div>
                )}

                <Link
                  href="/track-order"
                  className="mt-6 flex items-center gap-3 py-3 font-sans text-sm text-cream/75 hover:text-cream"
                >
                  <Package size={17} className="text-gold" />
                  Lacak Pesanan
                </Link>
              </nav>

              <div className="px-5 py-5 border-t border-cream/[0.08]">
                <a
                  href="https://www.instagram.com/cruiser.official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-xs tracking-[0.12em] uppercase text-gold hover:text-cream transition-colors"
                >
                  @cruiser.official
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
