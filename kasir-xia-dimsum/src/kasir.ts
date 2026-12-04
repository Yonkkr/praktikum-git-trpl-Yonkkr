// kasir.ts
// ============================================================================
// FUNGSI FILE : Logika inti program kasir. Berisi validasi input, pengelolaan
//               keranjang, perhitungan total, pencatatan transaksi, dan rekap
//               harian.
// ALASAN      : File ini tidak membaca input dan tidak mencetak apa pun. Setiap
//               function hanya menerima data lalu mengembalikan hasil, sehingga
//               mudah diuji otomatis (lihat folder tests/).
// DIPAKAI OLEH: main.ts (alur program), tampilan.ts (hitungTotal),
//               tests/kasir.test.ts (pengujian)
// ============================================================================

import { MAKS_JUMLAH_PER_ITEM } from "./menu";
import { ItemKeranjang, MenuItem, MetodeBayar, RekapHarian, Transaksi } from "./types";

// ----------------------------------------------------------------------------
// BAGIAN 1: VALIDASI INPUT
// Semua function validasi punya pola yang sama: input berupa teks mentah dari
// keyboard. Jika benar, function mengembalikan nilai yang sudah bersih. Jika
// salah, function mengembalikan null. Pemanggil cukup memeriksa "null atau
// bukan" untuk memutuskan apakah pertanyaan perlu diulang.
// ----------------------------------------------------------------------------

/**
 * Memeriksa nomor menu yang diketik kasir.
 *
 * @param input Teks yang diketik, misalnya "3".
 * @param menu  Daftar menu, dipakai untuk mengetahui nomor tertinggi.
 * @returns Indeks array (mulai dari 0) jika valid, atau null jika tidak valid.
 *          Contoh: "1" -> 0, "9" -> 8, "10" -> null, "abc" -> null.
 *
 * Alasan: nomor menu di layar dimulai dari 1, tetapi array dimulai dari 0,
 * sehingga hasilnya dikurangi 1. Regex /^\d+$/ memastikan isinya hanya digit,
 * jadi "1.5", "-1", dan "2abc" otomatis ditolak.
 */
export function validasiNomorMenu(input: string, menu: MenuItem[]): number | null {
  const teks = input.trim();
  if (!/^\d+$/.test(teks)) {
    return null; // bukan angka bulat positif
  }
  const nomor = Number(teks);
  if (nomor < 1 || nomor > menu.length) {
    return null; // di luar daftar menu
  }
  return nomor - 1;
}

/**
 * Memeriksa jumlah porsi yang diketik kasir.
 *
 * @param input Teks yang diketik, misalnya "3".
 * @returns Jumlah (angka) jika bilangan bulat 1 sampai MAKS_JUMLAH_PER_ITEM,
 *          atau null jika tidak valid.
 *          Contoh: "3" -> 3, "0" -> null, "-2" -> null, "1.5" -> null,
 *          "101" -> null.
 */
export function validasiJumlah(input: string): number | null {
  const teks = input.trim();
  if (!/^\d+$/.test(teks)) {
    return null;
  }
  const jumlah = Number(teks);
  if (jumlah < 1 || jumlah > MAKS_JUMLAH_PER_ITEM) {
    return null;
  }
  return jumlah;
}

/**
 * Memeriksa pilihan metode pembayaran.
 *
 * @param input "1" atau "tunai" untuk tunai, "2" atau "qris" untuk QRIS.
 *              Huruf besar atau kecil tidak berpengaruh.
 * @returns "tunai", "qris", atau null jika pilihan tidak dikenal.
 */
export function validasiMetode(input: string): MetodeBayar | null {
  const teks = input.trim().toLowerCase();
  if (teks === "1" || teks === "tunai") {
    return "tunai";
  }
  if (teks === "2" || teks === "qris") {
    return "qris";
  }
  return null;
}

/**
 * Memeriksa jawaban pertanyaan ya atau tidak.
 *
 * @param input "y" atau "ya" berarti ya; "n" atau "tidak" berarti tidak.
 * @returns true (ya), false (tidak), atau null jika jawaban tidak dikenal.
 *
 * Alasan: hasil "tidak" bernilai false, sedangkan jawaban salah bernilai null.
 * Karena itu pemanggil harus membandingkan dengan null secara eksplisit
 * (=== null), bukan memakai pemeriksaan "kosong".
 */
export function validasiYaTidak(input: string): boolean | null {
  const teks = input.trim().toLowerCase();
  if (teks === "y" || teks === "ya") {
    return true;
  }
  if (teks === "n" || teks === "tidak") {
    return false;
  }
  return null;
}

// ----------------------------------------------------------------------------
// BAGIAN 2: KERANJANG DAN TRANSAKSI
// ----------------------------------------------------------------------------

/**
 * Menambahkan menu ke keranjang. Jika menu yang sama sudah ada, jumlahnya
 * digabung dan tidak dibuat baris baru.
 *
 * @param keranjang Keranjang pelanggan saat ini (diubah langsung).
 * @param item      Menu yang dipilih.
 * @param jumlah    Jumlah porsi yang sudah tervalidasi.
 *
 * Alasan: tanpa penggabungan, pesanan "Dimsum Ori" dua kali akan muncul sebagai
 * dua baris di struk. Function ini tidak mengembalikan nilai (void) karena
 * tugasnya mengubah isi array keranjang.
 */
export function tambahKeKeranjang(keranjang: ItemKeranjang[], item: MenuItem, jumlah: number): void {
  for (const baris of keranjang) {
    if (baris.nama === item.nama) {
      baris.jumlah += jumlah;
      return;
    }
  }
  keranjang.push({ nama: item.nama, harga: item.harga, jumlah: jumlah, isi: item.isi });
}

/**
 * Menghitung total harga isi keranjang.
 *
 * @param keranjang Keranjang yang akan dihitung.
 * @returns Total dalam rupiah. Keranjang kosong menghasilkan 0.
 *
 * Rumus: total = jumlah dari (harga x jumlah) pada setiap baris.
 */
export function hitungTotal(keranjang: ItemKeranjang[]): number {
  let total = 0;
  for (const baris of keranjang) {
    total += baris.harga * baris.jumlah;
  }
  return total;
}

/**
 * Menyimpan satu transaksi ke daftar transaksi hari ini.
 *
 * @param daftarTransaksi Daftar semua transaksi hari ini (ditambah langsung).
 * @param keranjang       Isi keranjang yang dibayar.
 * @param total           Total transaksi (hasil hitungTotal).
 * @param metode          "tunai" atau "qris".
 * @returns Transaksi yang baru dibuat, dipakai untuk mencetak struk.
 *
 * Alasan: isi keranjang disalin (map dan spread) agar perubahan keranjang
 * berikutnya tidak ikut mengubah riwayat transaksi yang sudah dicatat.
 */
export function catatTransaksi(
  daftarTransaksi: Transaksi[],
  keranjang: ItemKeranjang[],
  total: number,
  metode: MetodeBayar
): Transaksi {
  const transaksiBaru: Transaksi = {
    id: daftarTransaksi.length + 1,
    waktu: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    items: keranjang.map((baris) => ({ ...baris })),
    total: total,
    metode: metode,
  };
  daftarTransaksi.push(transaksiBaru);
  return transaksiBaru;
}

// ----------------------------------------------------------------------------
// BAGIAN 3: REKAP HARIAN
// ----------------------------------------------------------------------------

/**
 * Merekap seluruh transaksi hari ini menjadi bahan laporan.
 *
 * @param daftarTransaksi Semua transaksi yang sudah dicatat.
 * @returns Objek rekap: jumlah transaksi, total tunai, total QRIS, total
 *          penjualan, total pcs, dan jumlah porsi per menu.
 *
 * Cara kerja: perulangan bersarang. Perulangan luar menelusuri transaksi
 * (memisahkan tunai dan QRIS dengan if). Perulangan dalam menelusuri isi
 * transaksi (menghitung pcs dan porsi per menu). Total pcs = jumlah porsi x
 * isi per porsi, sehingga 1 paket dihitung 16 pcs.
 */
export function rekapHarian(daftarTransaksi: Transaksi[]): RekapHarian {
  const rekap: RekapHarian = {
    jumlahTransaksi: daftarTransaksi.length,
    totalTunai: 0,
    totalQris: 0,
    totalPenjualan: 0,
    totalPcs: 0,
    rincianMenu: {},
  };

  for (const transaksi of daftarTransaksi) {
    if (transaksi.metode === "tunai") {
      rekap.totalTunai += transaksi.total;
    } else {
      rekap.totalQris += transaksi.total;
    }
    rekap.totalPenjualan += transaksi.total;

    for (const baris of transaksi.items) {
      rekap.totalPcs += baris.jumlah * baris.isi;
      rekap.rincianMenu[baris.nama] = (rekap.rincianMenu[baris.nama] ?? 0) + baris.jumlah;
    }
  }

  return rekap;
}
