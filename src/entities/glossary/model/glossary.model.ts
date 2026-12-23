export interface GlossaryEntry {
  code: string
  term: string
  meaning: string
  isConfirmed: boolean
}

/** Plain-language meanings for every code shown on screen. */
export const GLOSSARY: GlossaryEntry[] = [
  { code: 'Armada', term: 'Semua armada', meaning: 'Seluruh kendaraan dan alat pendukung milik perusahaan.', isConfirmed: true },
  { code: 'Kendaraan', term: 'Bus, truk, kapal dan pesawat', meaning: 'Armada yang berangkat membawa penumpang atau barang dan perlu awak.', isConfirmed: true },
  { code: 'Alat pendukung', term: 'Alat kerja di depo', meaning: 'Forklift, derek, genset, mobil servis dan alat angkat peti kemas.', isConfirmed: true },
  { code: 'Depo', term: 'Depo', meaning: 'Tempat kendaraan disimpan, dirawat dan diberangkatkan.', isConfirmed: true },
  { code: 'Wilayah', term: 'Wilayah kerja', meaning: 'Kumpulan beberapa depo dalam satu wilayah.', isConfirmed: true },
  { code: 'Divisi', term: 'Divisi kendaraan', meaning: 'Tim yang memegang satu jenis kendaraan di satu depo.', isConfirmed: true },
  { code: 'Kuat', term: 'Kekuatan', meaning: 'Jumlah yang dimiliki, siap maupun tidak siap.', isConfirmed: true },
  { code: 'S', term: 'Siap', meaning: 'Dapat dipakai untuk tugasnya.', isConfirmed: true },
  { code: 'T/S', term: 'Tidak siap', meaning: 'Tidak dapat dipakai sampai diperbaiki atau dirawat.', isConfirmed: true },
  { code: 'PU', term: 'Pengemudi utama', meaning: 'Pemimpin kendaraan: pengemudi bus atau truk, nakhoda kapal, atau pilot.', isConfirmed: true },
  { code: 'PK', term: 'Pengemudi kedua', meaning: 'Pengganti atau pendamping: pengemudi cadangan, mualim, atau kopilot.', isConfirmed: true },
  { code: 'JM', term: 'Juru mesin', meaning: 'Awak yang mengawasi mesin selama perjalanan kapal atau pesawat.', isConfirmed: true },
  { code: 'AL', term: 'Awak layanan', meaning: 'Awak yang melayani penumpang, misalnya kondektur bus.', isConfirmed: true },
  { code: 'PM', term: 'Pengatur muatan', meaning: 'Awak yang menata dan mengamankan barang.', isConfirmed: true },
  { code: 'Rencana', term: 'Rencana keberangkatan', meaning: 'Jumlah perjalanan dan jam jalan yang direncanakan tiap divisi per pekan, menurut jenis layanan.', isConfirmed: true },
  { code: 'Realisasi', term: 'Realisasi keberangkatan', meaning: 'Perjalanan yang benar-benar terlaksana dibandingkan rencana, termasuk yang batal.', isConfirmed: true },
  { code: 'Perjalanan', term: 'Perjalanan', meaning: 'Satu kali jalan satu kendaraan untuk satu layanan, dari berangkat sampai tiba.', isConfirmed: true },
  { code: 'Carter', term: 'Carter', meaning: 'Kendaraan disewa penuh oleh satu pelanggan.', isConfirmed: true },
  { code: 'WIB', term: 'Waktu Indonesia Barat', meaning: 'Zona waktu semua jam di Armada.', isConfirmed: true },
]

export function findGlossaryEntry(code: string) {
  return GLOSSARY.find((entry) => entry.code.toLowerCase() === code.toLowerCase())
}
