import { Droplets, Gift, ShieldCheck, Wallet } from 'lucide-react'

// Facts the store already states elsewhere (FAQ, product specs). Keep these
// in sync with what the shop really offers.
const ITEMS = [
  {
    icon: Droplets,
    title: 'Extrait De Parfum',
    text: 'Konsentrasi tertinggi, wangi lebih pekat & tahan lama',
  },
  {
    icon: ShieldCheck,
    title: '100% Original',
    text: 'Dikirim langsung dari brand CRUISER',
  },
  {
    icon: Wallet,
    title: 'Bayar Mudah',
    text: 'QRIS, transfer bank, atau COD',
  },
  {
    icon: Gift,
    title: 'Kemasan Premium',
    text: 'Siap jadi hadiah untuk orang tersayang',
  },
]

export function TrustBar() {
  return (
    <section aria-label="Keunggulan CRUISER" className="relative border-b border-cream/[0.08] bg-obsidian-3">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <ul className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x divide-cream/[0.08]">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3 sm:gap-4 px-2 sm:px-6 py-5 lg:py-6">
              <span className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gold/10 flex items-center justify-center">
                <Icon size={18} className="text-gold" strokeWidth={1.6} />
              </span>
              <span className="min-w-0">
                <span className="block font-sans text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-cream">
                  {title}
                </span>
                <span className="hidden sm:block font-sans text-xs text-cream/55 leading-snug mt-0.5">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
