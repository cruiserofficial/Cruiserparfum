'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Save, Upload, X, Plus, Trash2, QrCode, Building2, Eye, EyeOff, Search, MapPin, Loader2, CheckCircle2, Truck } from 'lucide-react'
import type { BiteshipArea } from '@/lib/biteship'
import toast from 'react-hot-toast'

interface BankAccount {
  id: string
  bankName: string
  accountNumber: string
  accountName: string
}

export default function SettingsPage() {
  const qrisInputRef = useRef<HTMLInputElement>(null)

  const [general, setGeneral] = useState({
    storeName: 'CRUISER',
    storeEmail: 'cruiser.official1@gmail.com',
    whatsapp: '',
    instagram: 'https://instagram.com/cruiser.official',
    shopee: '',
    freeShippingThreshold: 500_000,
    maintenanceMode: false,
  })

  const [payment, setPayment] = useState({
    midtransActive: false,
    qrisActive: true,
    bankTransferActive: true,
    codActive: false,
  })

  const [qrisImage, setQrisImage] = useState<string>('')
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [showAddBank, setShowAddBank] = useState(false)
  const [newBank, setNewBank] = useState({ bankName: '', accountNumber: '', accountName: '' })
  const [showKey, setShowKey] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [offlineSold, setOfflineSold] = useState(0)

  const [shippingOrigin, setShippingOrigin] = useState({
    contactName: '',
    phone: '',
    address: '',
  })
  const [originArea, setOriginArea] = useState<BiteshipArea | null>(null)
  const [areaQuery, setAreaQuery] = useState('')
  const [areaResults, setAreaResults] = useState<BiteshipArea[]>([])
  const [searchingArea, setSearchingArea] = useState(false)
  const areaSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings')
      if (!res.ok) return
      const { settings } = await res.json()

      if (settings.store_info) {
        const info = settings.store_info as { phone?: string; instagram?: string; shopee?: string }
        setGeneral((prev) => ({
          ...prev,
          whatsapp: info.phone ?? '',
          instagram: info.instagram ? `https://instagram.com/${info.instagram}` : prev.instagram,
          shopee: info.shopee ?? '',
        }))
      }
      if (settings.offline_sold_total != null) {
        setOfflineSold(Math.max(0, Math.floor(Number(settings.offline_sold_total)) || 0))
      }
      if (settings.maintenance_mode) {
        const maint = settings.maintenance_mode as { enabled?: boolean }
        setGeneral((prev) => ({ ...prev, maintenanceMode: maint.enabled === true }))
      }
      if (settings.payment_methods) {
        const pm = settings.payment_methods as { midtrans?: boolean; qris?: boolean; bankTransfer?: boolean; cod?: boolean }
        setPayment({
          midtransActive: pm.midtrans ?? false,
          qrisActive: pm.qris ?? true,
          bankTransferActive: pm.bankTransfer ?? true,
          codActive: pm.cod ?? false,
        })
      }
      if (settings.qris_image && settings.qris_image !== null) {
        setQrisImage(String(settings.qris_image))
      }
      if (Array.isArray(settings.bank_accounts)) {
        setBankAccounts(settings.bank_accounts as BankAccount[])
      }
      if (settings.shipping_origin) {
        const origin = settings.shipping_origin as {
          contactName?: string; phone?: string; address?: string
          areaId?: string; district?: string; city?: string; province?: string; postalCode?: string
        }
        setShippingOrigin({
          contactName: origin.contactName ?? '',
          phone: origin.phone ?? '',
          address: origin.address ?? '',
        })
        if (origin.areaId) {
          setOriginArea({
            id: origin.areaId,
            name: origin.district ?? '',
            administrative_division_level_1_name: origin.province ?? '',
            administrative_division_level_2_name: origin.city ?? '',
            administrative_division_level_3_name: origin.district ?? '',
            postal_code: origin.postalCode ?? '',
          })
        }
      }
    } catch {
      // Settings not critical — fail silently
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  async function saveToDb(key: string, value: unknown) {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value }),
      })
      if (!res.ok) throw new Error('Failed')
    } catch {
      toast.error('Gagal menyimpan ke database')
    }
  }

  async function saveGeneral() {
    await saveToDb('store_info', {
      phone: general.whatsapp,
      address: '',
      instagram: general.instagram.replace('https://instagram.com/', ''),
      shopee: general.shopee,
    })
    await saveToDb('maintenance_mode', { enabled: general.maintenanceMode })
    toast.success('Pengaturan umum disimpan')
  }

  async function saveOfflineSold() {
    await saveToDb('offline_sold_total', String(Math.max(0, Math.floor(offlineSold) || 0)))
    toast.success('Penjualan di luar website disimpan')
  }

  async function savePayment() {
    await saveToDb('payment_methods', {
      midtrans: payment.midtransActive,
      qris: payment.qrisActive,
      bankTransfer: payment.bankTransferActive,
      cod: payment.codActive,
    })
    toast.success('Metode pembayaran disimpan')
  }

  function handleQrisUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('File harus berupa gambar'); return }
    if (file.size > 3 * 1024 * 1024) { toast.error('Ukuran gambar maks. 3MB'); return }
    const reader = new FileReader()
    reader.onload = async (ev) => {
      const result = ev.target?.result as string
      setQrisImage(result)
      await saveToDb('qris_image', result)
      toast.success('Gambar QRIS berhasil disimpan')
    }
    reader.readAsDataURL(file)
  }

  async function removeQris() {
    setQrisImage('')
    await saveToDb('qris_image', null)
    toast.success('Gambar QRIS dihapus')
  }

  async function addBankAccount(e: React.FormEvent) {
    e.preventDefault()
    if (!newBank.bankName || !newBank.accountNumber || !newBank.accountName) {
      toast.error('Lengkapi semua field rekening')
      return
    }
    const updated = [...bankAccounts, { ...newBank, id: `bank_${Date.now()}` }]
    setBankAccounts(updated)
    await saveToDb('bank_accounts', updated)
    setNewBank({ bankName: '', accountNumber: '', accountName: '' })
    setShowAddBank(false)
    toast.success('Rekening berhasil ditambahkan')
  }

  async function deleteBankAccount(id: string) {
    const updated = bankAccounts.filter((b) => b.id !== id)
    setBankAccounts(updated)
    await saveToDb('bank_accounts', updated)
    toast.success('Rekening dihapus')
  }

  const handleAreaSearch = useCallback((q: string) => {
    setAreaQuery(q)
    setOriginArea(null)
    if (areaSearchTimeout.current) clearTimeout(areaSearchTimeout.current)
    if (q.length < 3) { setAreaResults([]); return }
    areaSearchTimeout.current = setTimeout(async () => {
      setSearchingArea(true)
      try {
        const res = await fetch(`/api/shipping/areas?q=${encodeURIComponent(q)}`)
        const data = await res.json() as { areas: BiteshipArea[] }
        setAreaResults(data.areas ?? [])
      } catch { setAreaResults([]) }
      finally { setSearchingArea(false) }
    }, 400)
  }, [])

  function selectOriginArea(area: BiteshipArea) {
    setOriginArea(area)
    setAreaQuery('')
    setAreaResults([])
  }

  async function saveShippingOrigin() {
    if (!shippingOrigin.contactName.trim() || !shippingOrigin.phone.trim() || !shippingOrigin.address.trim()) {
      toast.error('Lengkapi nama, telepon, dan alamat pengirim')
      return
    }
    if (!originArea) {
      toast.error('Pilih kecamatan asal pengiriman')
      return
    }
    await saveToDb('shipping_origin', {
      contactName: shippingOrigin.contactName.trim(),
      phone: shippingOrigin.phone.trim(),
      address: shippingOrigin.address.trim(),
      areaId: originArea.id,
      district: originArea.administrative_division_level_3_name,
      city: originArea.administrative_division_level_2_name,
      province: originArea.administrative_division_level_1_name,
      postalCode: originArea.postal_code,
    })
    toast.success('Alamat pengirim disimpan')
  }

  if (!loaded) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl text-cream">Pengaturan</h1>
        <p className="font-sans text-xs text-cream/55 mt-1">Konfigurasi toko CRUISER</p>
      </div>

      {/* Informasi Toko */}
      <div className="glass p-6 space-y-5">
        <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Informasi Toko</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'Nama Toko', key: 'storeName', type: 'text' },
            { label: 'Email', key: 'storeEmail', type: 'email' },
            { label: 'WhatsApp (dengan 62)', key: 'whatsapp', type: 'tel', placeholder: '628123456789' },
            { label: 'Instagram URL', key: 'instagram', type: 'url' },
            { label: 'Shopee URL', key: 'shopee', type: 'url' },
            { label: 'Gratis Ongkir Min. (Rp)', key: 'freeShippingThreshold', type: 'number' },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">{label}</label>
              <input
                type={type}
                value={(general as Record<string, unknown>)[key] as string}
                onChange={(e) => setGeneral((p) => ({ ...p, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
                placeholder={placeholder}
                className="input-luxury w-full text-sm"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-cream/[0.06]">
          <div>
            <p className="font-sans text-sm text-cream">Maintenance Mode</p>
            <p className="font-sans text-[10px] text-cream/50">Tampilkan halaman under maintenance ke pengunjung</p>
          </div>
          <button
            onClick={() => setGeneral((p) => ({ ...p, maintenanceMode: !p.maintenanceMode }))}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${general.maintenanceMode ? 'bg-amber-400' : 'bg-cream/10'}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-obsidian transition-all duration-300 ${general.maintenanceMode ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        <button onClick={saveGeneral} className="btn-luxury flex items-center gap-2 px-5 py-2.5 text-xs">
          <Save size={13} /> Simpan Pengaturan Umum
        </button>
      </div>

      {/* Penjualan di luar website */}
      <div className="glass p-6 space-y-4">
        <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Penjualan di Luar Website</h2>
        <p className="font-sans text-xs text-cream/50">
          Jumlah botol yang sudah terjual di luar website (offline, bazar, marketplace), sesuai catatan penjualan
          toko. Angka ini ditambah penjualan dari website, lalu tampil di beranda sebagai &ldquo;… botol terjual&rdquo;.
          Isi 0 untuk menyembunyikan.
        </p>
        <div className="max-w-xs">
          <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">
            Botol terjual di luar website
          </label>
          <input
            type="number"
            min={0}
            value={offlineSold}
            onChange={(e) => setOfflineSold(Number(e.target.value))}
            className="input-luxury w-full text-sm"
          />
        </div>
        <button onClick={saveOfflineSold} className="btn-luxury flex items-center gap-2 px-5 py-2.5 text-xs">
          <Save size={13} /> Simpan
        </button>
      </div>

      {/* Alamat Pengirim / Pickup */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Truck size={15} className="text-gold/70" />
          <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Alamat Pengirim (Pickup)</h2>
        </div>
        <p className="font-sans text-xs text-cream/50">
          Alamat ini digunakan sebagai titik jemput saat order otomatis dikirim ke Biteship setelah pembayaran dikonfirmasi.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">Nama Kontak</label>
            <input
              type="text"
              value={shippingOrigin.contactName}
              onChange={(e) => setShippingOrigin((p) => ({ ...p, contactName: e.target.value }))}
              placeholder="Nama penanggung jawab gudang"
              className="input-luxury w-full text-sm"
            />
          </div>
          <div>
            <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">Nomor Telepon</label>
            <input
              type="tel"
              value={shippingOrigin.phone}
              onChange={(e) => setShippingOrigin((p) => ({ ...p, phone: e.target.value }))}
              placeholder="08xxxxxxxxxx"
              className="input-luxury w-full text-sm"
            />
          </div>
        </div>
        <div>
          <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">Alamat Lengkap</label>
          <textarea
            value={shippingOrigin.address}
            onChange={(e) => setShippingOrigin((p) => ({ ...p, address: e.target.value }))}
            rows={2}
            placeholder="Nama jalan, nomor, RT/RW..."
            className="input-luxury w-full text-sm resize-none"
          />
        </div>
        <div>
          <label className="font-sans text-[10px] tracking-widest uppercase text-cream/55 block mb-1.5">Kecamatan Asal</label>
          {originArea ? (
            <div className="border border-gold/30 bg-gold/5 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 size={14} className="text-gold flex-shrink-0" />
                <div>
                  <p className="font-sans text-sm text-cream truncate">{originArea.administrative_division_level_3_name}, {originArea.administrative_division_level_2_name}</p>
                  <p className="font-sans text-xs text-cream/35">{originArea.administrative_division_level_1_name} · {originArea.postal_code}</p>
                </div>
              </div>
              <button type="button" onClick={() => { setOriginArea(null); setAreaQuery('') }} className="text-cream/50 hover:text-cream flex-shrink-0">
                <X size={13} />
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream/25 pointer-events-none" />
              <input
                type="text"
                value={areaQuery}
                onChange={(e) => handleAreaSearch(e.target.value)}
                placeholder="Cari kecamatan atau kode pos..."
                className="w-full bg-cream/[0.04] border border-cream/10 focus:border-gold/50 outline-none pl-9 pr-9 py-3 font-sans text-sm text-cream placeholder:text-cream/55 transition-colors"
              />
              {searchingArea && <Loader2 size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cream/25 animate-spin" />}
              {areaResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 border border-cream/10 border-t-0 bg-[#111] max-h-44 overflow-y-auto">
                  {areaResults.map((area) => (
                    <button key={area.id} type="button" onClick={() => selectOriginArea(area)}
                      className="w-full text-left px-3 py-2.5 hover:bg-cream/5 border-b border-cream/[0.04] last:border-0 flex items-start gap-2">
                      <MapPin size={12} className="text-cream/55 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-sans text-sm text-cream">{area.administrative_division_level_3_name}</p>
                        <p className="font-sans text-xs text-cream/35">{area.administrative_division_level_2_name} · {area.postal_code}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <button onClick={saveShippingOrigin} className="btn-luxury flex items-center gap-2 px-5 py-2.5 text-xs">
          <Save size={13} /> Simpan Alamat Pengirim
        </button>
      </div>

      {/* QRIS */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-2">
          <QrCode size={15} className="text-gold/70" />
          <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Gambar QRIS</h2>
        </div>
        <p className="font-sans text-xs text-cream/50">
          Upload gambar QRIS kamu di sini. Gambar ini akan ditampilkan ke pelanggan saat memilih pembayaran QRIS.
        </p>

        {qrisImage ? (
          <div className="flex flex-col items-start gap-4">
            <div className="relative border border-cream/10 p-2 bg-cream/[0.02]">
              <img src={qrisImage} alt="QRIS" className="max-w-[220px] max-h-[220px] object-contain" />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => qrisInputRef.current?.click()}
                className="flex items-center gap-2 font-sans text-xs text-cream/50 hover:text-cream border border-cream/10 hover:border-cream/20 px-4 py-2 transition-all"
              >
                <Upload size={13} /> Ganti Gambar
              </button>
              <button
                onClick={removeQris}
                className="flex items-center gap-2 font-sans text-xs text-red-600/60 hover:text-red-600 border border-red-400/10 hover:border-red-400/30 px-4 py-2 transition-all"
              >
                <X size={13} /> Hapus
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => qrisInputRef.current?.click()}
            className="w-full border border-dashed border-cream/15 hover:border-gold/30 py-10 flex flex-col items-center gap-3 transition-all group"
          >
            <QrCode size={32} className="text-cream/15 group-hover:text-gold/30 transition-colors" />
            <div className="text-center">
              <p className="font-sans text-sm text-cream/50 group-hover:text-cream/50 transition-colors">Klik untuk upload gambar QRIS</p>
              <p className="font-sans text-xs text-cream/15 mt-1">JPG, PNG, atau WebP · Maks. 3MB</p>
            </div>
          </button>
        )}
        <input ref={qrisInputRef} type="file" accept="image/*" onChange={handleQrisUpload} className="hidden" />
      </div>

      {/* Rekening Bank */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={15} className="text-gold/70" />
            <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Rekening Bank</h2>
          </div>
          <button
            onClick={() => setShowAddBank((v) => !v)}
            className="flex items-center gap-1.5 font-sans text-[10px] tracking-widest uppercase text-gold/60 hover:text-gold border border-gold/20 hover:border-gold/40 px-3 py-1.5 transition-all"
          >
            <Plus size={12} /> Tambah Rekening
          </button>
        </div>

        {showAddBank && (
          <form onSubmit={addBankAccount} className="border border-cream/10 p-4 space-y-3 bg-cream/[0.02]">
            <p className="font-sans text-[10px] tracking-widest uppercase text-cream/55">Rekening Baru</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-sans text-[10px] tracking-widest uppercase text-cream/50 block mb-1">Nama Bank</label>
                <select
                  value={newBank.bankName}
                  onChange={(e) => setNewBank((p) => ({ ...p, bankName: e.target.value }))}
                  className="input-luxury w-full text-sm"
                >
                  <option value="" className="bg-obsidian-3">Pilih bank</option>
                  {['BCA', 'BNI', 'BRI', 'Mandiri', 'CIMB Niaga', 'Permata', 'BSI', 'Jenius (SMBC)', 'SeaBank', 'GoPay', 'OVO', 'DANA'].map((b) => (
                    <option key={b} value={b} className="bg-obsidian-3">{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-sans text-[10px] tracking-widest uppercase text-cream/50 block mb-1">Nomor Rekening</label>
                <input type="text" value={newBank.accountNumber} onChange={(e) => setNewBank((p) => ({ ...p, accountNumber: e.target.value }))} placeholder="1234567890" className="input-luxury w-full text-sm font-mono" />
              </div>
              <div>
                <label className="font-sans text-[10px] tracking-widest uppercase text-cream/50 block mb-1">Nama Pemilik</label>
                <input type="text" value={newBank.accountName} onChange={(e) => setNewBank((p) => ({ ...p, accountName: e.target.value }))} placeholder="Nama sesuai rekening" className="input-luxury w-full text-sm" />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-luxury px-4 py-2 text-xs flex items-center gap-1.5"><Save size={12} /> Simpan</button>
              <button type="button" onClick={() => setShowAddBank(false)} className="btn-luxury-outline px-4 py-2 text-xs">Batal</button>
            </div>
          </form>
        )}

        {bankAccounts.length === 0 && !showAddBank ? (
          <div className="text-center py-8">
            <Building2 size={28} className="text-cream/10 mx-auto mb-3" />
            <p className="font-sans text-sm text-cream/25">Belum ada rekening bank</p>
            <p className="font-sans text-xs text-cream/15 mt-1">Tambahkan rekening untuk menerima transfer</p>
          </div>
        ) : (
          <div className="space-y-2">
            {bankAccounts.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-3 px-3 bg-cream/[0.02] border border-cream/[0.06] group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gold/10 border border-gold/15 flex items-center justify-center flex-shrink-0">
                    <span className="font-sans text-[9px] font-bold text-gold/70 text-center leading-tight">{b.bankName.slice(0, 4)}</span>
                  </div>
                  <div>
                    <p className="font-sans text-sm text-cream">{b.bankName}</p>
                    <p className="font-mono text-xs text-cream/50">{b.accountNumber}</p>
                    <p className="font-sans text-[10px] text-cream/50">{b.accountName}</p>
                  </div>
                </div>
                <button onClick={() => deleteBankAccount(b.id)} className="text-cream/15 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Metode Pembayaran */}
      <div className="glass p-6 space-y-4">
        <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">Metode Pembayaran Aktif</h2>
        <div className="space-y-3">
          {[
            { key: 'midtransActive', label: 'Midtrans (QRIS, VA, Kartu)', desc: 'Payment gateway — butuh API key' },
            { key: 'qrisActive', label: 'QRIS Static', desc: 'Tampilkan gambar QRIS yang diupload di atas' },
            { key: 'bankTransferActive', label: 'Transfer Bank', desc: 'Tampilkan rekening bank yang ditambahkan di atas' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between py-3 border-b border-cream/[0.04] last:border-0">
              <div>
                <p className="font-sans text-sm text-cream">{label}</p>
                <p className="font-sans text-[10px] text-cream/50">{desc}</p>
              </div>
              <button
                onClick={() => setPayment((p) => ({ ...p, [key]: !p[key as keyof typeof p] }))}
                className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${payment[key as keyof typeof payment] ? 'bg-gold' : 'bg-cream/10'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-obsidian transition-all duration-300 ${payment[key as keyof typeof payment] ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
        <button onClick={savePayment} className="btn-luxury flex items-center gap-2 px-5 py-2.5 text-xs">
          <Save size={13} /> Simpan Metode Pembayaran
        </button>
      </div>

      {/* API Keys */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-xs tracking-widest uppercase text-gold/70">API Keys</h2>
          <button
            onClick={() => setShowKey((v) => !v)}
            className="flex items-center gap-1.5 font-sans text-[10px] text-cream/55 hover:text-cream transition-colors"
          >
            {showKey ? <EyeOff size={12} /> : <Eye size={12} />}
            {showKey ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>
        <p className="font-sans text-xs text-cream/50">
          API keys dikelola melalui environment variables di Cloudflare Dashboard atau file{' '}
          <code className="text-gold/60">.dev.vars</code>.
        </p>
        <div className="space-y-2">
          {[
            { label: 'Midtrans Server Key', env: 'MIDTRANS_SERVER_KEY' },
            { label: 'Biteship API Key', env: 'BITESHIP_API_KEY' },
            { label: 'Resend API Key', env: 'RESEND_API_KEY' },
          ].map(({ label, env }) => (
            <div key={env} className="flex items-center justify-between py-2 border-b border-cream/[0.04] last:border-0">
              <span className="font-sans text-xs text-cream/60">{label}</span>
              <code className="font-mono text-[10px] text-cream/50">
                {showKey ? `process.env.${env}` : '••••••••••••••••'}
              </code>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
