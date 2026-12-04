import { ItemKeranjang, MenuItem } from "./types";

export function tambahKeKeranjang(keranjang: ItemKeranjang[], item: MenuItem, jumlah: number): void {
  for (const baris of keranjang) {
    if (baris.nama === item.nama) {
      baris.jumlah += jumlah;
      return;
    }
  }
  keranjang.push({ nama: item.nama, harga: item.harga, jumlah: jumlah, isi: item.isi });
}

export function hitungTotal(keranjang: ItemKeranjang[]): number {
  let total = 0;
  for (const baris of keranjang) {
    total += baris.harga * baris.jumlah;
  }
  return total;
}