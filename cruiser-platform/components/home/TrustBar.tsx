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
    <section aria-label="Keunggulan CRUISER" className="relative border-y border-gold/10 bg-obsidian-2">
      <div className="container max-w-7xl mx-auto px-6">
        <ul className="grid grid-cols-2 lg:grid-cols-4 divide-gold/10 lg:divide-x">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center text-center gap-3 px-4 py-8 lg:py-10">
              <span className="w-11 h-11 rounded-full border border-gold/25 bg-gold/[0.06] flex items-center justify-center">
                <Icon size={18} className="text-gold" strokeWidth={1.5} />
              </span>
              <p className="font-sans text-[11px] font-semibold tracking-[0.25em] uppercase text-cream">
                {title}
              </p>
              <p className="font-serif text-sm text-cream/55 leading-snug max-w-[220px]">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
