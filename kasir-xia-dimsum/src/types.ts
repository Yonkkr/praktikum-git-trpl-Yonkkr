// types.ts
// ============================================================================
// FUNGSI FILE : Mendefinisikan bentuk (tipe) semua data yang dipakai program.
// ALASAN      : TypeScript memeriksa tipe saat kode ditulis, sehingga salah
//               nama atribut atau salah jenis data ketahuan sebelum program
//               dijalankan.
// DIPAKAI OLEH: menu.ts, kasir.ts, tampilan.ts, main.ts
// ============================================================================

/**
 * Metode pembayaran. Hanya dua nilai yang boleh dipakai, sesuai hasil
 * observasi: mitra menerima pembayaran tunai dan QRIS.
 * Jenis ini disebut "union type": nilai lain (misalnya "kartu") akan ditolak
 * oleh TypeScript saat kode ditulis.
 */
export type MetodeBayar = "tunai" | "qris";

/**
 * Satu baris menu seperti pada banner gerobak.
 * - nama     : nama menu yang tampil di layar
 * - harga    : harga per porsi, dalam rupiah
 * - kategori : "satuan" (dijual per pcs) atau "paket" (dijual satu paket)
 * - isi      : jumlah pcs dimsum dalam satu porsi (satuan = 1, paket = 16).
 *              Dipakai untuk menghitung "total pcs terjual" pada laporan.
 */
export interface MenuItem {
  nama: string;
  harga: number;
  kategori: "satuan" | "paket";
  isi: number;
}

/**
 * Satu baris di keranjang belanja pelanggan.
 * Nama, harga, dan isi disalin dari menu supaya riwayat transaksi tidak
 * berubah jika harga menu diubah di kemudian hari.
 */
export interface ItemKeranjang {
  nama: string;
  harga: number;
  jumlah: number;
  isi: number;
}

/**
 * Satu transaksi yang sudah dibayar.
 * - id     : nomor urut transaksi hari ini (dimulai dari 1)
 * - waktu  : jam dan menit transaksi dicatat
 * - items  : isi keranjang saat dibayar
 * - total  : total yang dibayar pelanggan
 * - metode : "tunai" atau "qris"
 */
export interface Transaksi {
  id: number;
  waktu: string;
  items: ItemKeranjang[];
  total: number;
  metode: MetodeBayar;
}

/**
 * Hasil rekap penjualan satu hari (isi laporan harian).
 * rincianMenu adalah object yang berfungsi sebagai kamus:
 * nama menu -> jumlah porsi terjual. Contoh: { "Dimsum Ori": 5 }
 */
export interface RekapHarian {
  jumlahTransaksi: number;
  totalTunai: number;
  totalQris: number;
  totalPenjualan: number;
  totalPcs: number;
  rincianMenu: Record<string, number>;
}
