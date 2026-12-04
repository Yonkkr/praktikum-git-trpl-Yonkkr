// main.ts
// ============================================================================
// FUNGSI FILE : PROGRAM UTAMA kasir Xia Dimsum. File ini mengatur alur: membaca
//               input dari keyboard, memanggil function di kasir.ts, dan
//               menampilkan hasil lewat tampilan.ts.
// CARA JALAN  : npm start
// ALUR        : Dua perulangan bersarang.
//               - Perulangan luar : satu putaran = satu pelanggan.
//               - Perulangan dalam: satu putaran = satu jenis menu yang dipesan.
//               Setelah pelanggan terakhir, program mencetak laporan harian.
// ============================================================================

import { createInterface } from "node:readline";
import { MAKS_JUMLAH_PER_ITEM, MENU } from "./menu";
import {
  catatTransaksi,
  hitungTotal,
  rekapHarian,
  tambahKeKeranjang,
  validasiJumlah,
  validasiMetode,
  validasiNomorMenu,
  validasiYaTidak,
} from "./kasir";
import {
  cetakRekap,
  cetakStruk,
  pesanError,
  pesanInfo,
  pesanSukses,
  tampilkanBanner,
  tampilkanKeranjang,
  tampilkanMenu,
  warna,
} from "./tampilan";
import { ItemKeranjang, Transaksi } from "./types";

/**
 * Dilempar ketika input keyboard habis (misalnya pengguna menekan Ctrl+D atau
 * input dari file berakhir). Dipakai untuk menghentikan program dengan rapi
 * sambil tetap menampilkan laporan transaksi yang sudah dibayar.
 */
class InputBerakhir extends Error {}

/**
 * Function utama. Bersifat async karena program harus MENUNGGU pengguna
 * mengetik jawaban; kata kunci await dipakai untuk menunggu satu baris input.
 */
async function main(): Promise<void> {
  const rl = createInterface({ input: process.stdin });
  const barisInput = rl[Symbol.asyncIterator]();

  /**
   * Menampilkan pertanyaan lalu menunggu satu baris jawaban.
   * @param pertanyaan Teks pertanyaan yang tampil di layar.
   * @returns Jawaban yang diketik pengguna.
   * @throws InputBerakhir jika tidak ada input lagi.
   */
  async function tanya(pertanyaan: string): Promise<string> {
    process.stdout.write(warna.cyan(pertanyaan));
    const hasil = await barisInput.next();
    if (hasil.done) {
      throw new InputBerakhir();
    }
    if (!process.stdin.isTTY) {
      console.log(hasil.value); // saat input dari pipe, tampilkan jawabannya supaya log terbaca
    }
    return hasil.value;
  }

  /**
   * Mengulang pertanyaan sampai jawaban lolos validasi.
   * @param pertanyaan Teks pertanyaan.
   * @param validasi   Function validasi: mengembalikan null jika jawaban salah.
   * @param pesan      Pesan yang dicetak setiap kali jawaban salah.
   * @returns Nilai yang sudah tervalidasi (tidak pernah null).
   *
   * Tipe <T> (generic) membuat function ini dapat dipakai untuk berbagai jenis
   * hasil: angka, "tunai"/"qris", atau true/false.
   */
  async function tanyaSampaiValid<T>(
    pertanyaan: string,
    validasi: (jawaban: string) => T | null,
    pesan: string
  ): Promise<T> {
    while (true) {
      const jawaban = await tanya(pertanyaan);
      const hasil = validasi(jawaban);
      if (hasil !== null) {
        return hasil;
      }
      pesanError(pesan);
    }
  }

  tampilkanBanner();

  const daftarTransaksi: Transaksi[] = [];

  try {
    let adaPelangganLagi = true;
    while (adaPelangganLagi) {
      // ---- Perulangan luar: satu pelanggan ----
      const keranjang: ItemKeranjang[] = [];

      let tambahLagi = true;
      while (tambahLagi) {
        // ---- Perulangan dalam: satu jenis menu ----
        tampilkanMenu(MENU);
        const indeks = await tanyaSampaiValid(
          "Pilih nomor menu: ",
          (jawaban) => validasiNomorMenu(jawaban, MENU),
          `Menu tidak valid. Masukkan nomor 1 sampai ${MENU.length}.`
        );
        const jumlah = await tanyaSampaiValid(
          `Jumlah porsi (1-${MAKS_JUMLAH_PER_ITEM}): `,
          validasiJumlah,
          `Jumlah tidak valid. Masukkan bilangan bulat 1 sampai ${MAKS_JUMLAH_PER_ITEM}.`
        );
        tambahKeKeranjang(keranjang, MENU[indeks], jumlah);
        tampilkanKeranjang(keranjang);
        tambahLagi = await tanyaSampaiValid(
          "Tambah menu lagi? (y/n): ",
          validasiYaTidak,
          "Jawab dengan y atau n."
        );
      }

      // ---- Pembayaran dan pencatatan ----
      const metode = await tanyaSampaiValid(
        "Metode bayar (1 = tunai, 2 = qris): ",
        validasiMetode,
        "Metode tidak valid. Ketik 1 (tunai) atau 2 (qris)."
      );
      const total = hitungTotal(keranjang);
      const transaksi = catatTransaksi(daftarTransaksi, keranjang, total, metode);
      cetakStruk(transaksi);
      pesanSukses("Transaksi tercatat.");

      adaPelangganLagi = await tanyaSampaiValid(
        "Ada pelanggan lagi? (y/n): ",
        validasiYaTidak,
        "Jawab dengan y atau n."
      );
    }
  } catch (error) {
    if (error instanceof InputBerakhir) {
      pesanInfo("\nInput berakhir. Transaksi yang belum dibayar tidak dicatat.");
    } else {
      throw error;
    }
  } finally {
    rl.close();
  }

  // ---- Laporan harian ----
  const tanggal = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  cetakRekap(rekapHarian(daftarTransaksi), tanggal);
}

main();
