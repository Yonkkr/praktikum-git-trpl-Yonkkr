// menu.ts
// ============================================================================
// FUNGSI FILE : Menyimpan data menu dan harga Xia Dimsum.
// SUMBER DATA : Banner menu pada gerobak (Laporan Observasi, bagian C dan
//               Gambar 3). Menu yang tidak terlihat jelas pada foto tidak
//               dimasukkan (lihat batasan masalah).
// CARA UBAH   : Untuk menambah menu atau mengubah harga, cukup ubah isi array
//               MENU di bawah. Nomor menu di layar mengikuti urutan array,
//               jadi bagian lain program tidak perlu diubah.
// ============================================================================

import { MenuItem } from "./types";

/**
 * Daftar menu. Tipe datanya array of object.
 * Nomor menu yang dilihat pelanggan = indeks array + 1.
 */
export const MENU: MenuItem[] = [
  // Menu satuan
  { nama: "Dimsum Ori", harga: 10500, kategori: "satuan", isi: 1 },
  { nama: "Dimsum Mentai", harga: 13500, kategori: "satuan", isi: 1 },
  { nama: "Dimsum Cheese", harga: 15000, kategori: "satuan", isi: 1 },
  { nama: "Dimsum Tartar", harga: 15000, kategori: "satuan", isi: 1 },

  // Paket dimsum isi 16
  { nama: "Paket Ori (isi 16)", harga: 60500, kategori: "paket", isi: 16 },
  { nama: "Paket Mentai (isi 16)", harga: 77000, kategori: "paket", isi: 16 },
  { nama: "Paket Cheese (isi 16)", harga: 86000, kategori: "paket", isi: 16 },
  { nama: "Paket Mix Cheese & Mentai (isi 16)", harga: 82000, kategori: "paket", isi: 16 },
  { nama: "Paket Mix Mentai & Ori (isi 16)", harga: 68000, kategori: "paket", isi: 16 },
];

/**
 * Batas jumlah porsi untuk satu kali input.
 * Tujuannya mencegah salah ketik (misalnya 1000 padahal maksud 10).
 */
export const MAKS_JUMLAH_PER_ITEM = 100;
