declare const require: (moduleName: string) => any;
declare const process: any;

const readline = require("readline");

const terminal: any = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// ======================================================
// DEFINISI TIPE DATA
// ======================================================

// Struktur data untuk satu item menu makanan/minuman.
interface MenuItem {
    kode: string;
    nama: string;
    kategori: string;
    harga: number;
    stok: number;
}

// Struktur data untuk satu item di keranjang pesanan.
interface ItemKeranjang {
    kode: string;
    nama: string;
    kategori: string;
    harga: number;
    jumlah: number;
}

// Struktur data untuk hasil perhitungan biaya.
interface Rincian {
    subtotal: number;
    diskonPersen: number;
    nilaiDiskon: number;
    setelahDiskon: number;
    pajak: number;
    biayaLayanan: number;
    total: number;
}

// Struktur data untuk hasil pembayaran.
interface HasilPembayaran {
    berhasil: boolean;
    metode: string;
    uangDiterima: number;
    kembalian: number;
}
// ======================================================
// DATA PROGRAM
// ======================================================

const daftarFilm: string[] = [
    "Petualangan Nusantara",
    "Galaxy Mission",
    "Mystery Night"
];

const daftarMenu: MenuItem[] = [
    { kode: "M01", nama: "Popcorn Asin", kategori: "Makanan", harga: 20000, stok: 20 },
    { kode: "M02", nama: "Popcorn Caramel", kategori: "Makanan", harga: 23000, stok: 20 },
    { kode: "M03", nama: "Nachos Keju", kategori: "Makanan", harga: 25000, stok: 15 },
    { kode: "M04", nama: "Hot Dog", kategori: "Makanan", harga: 22000, stok: 15 },
    { kode: "M05", nama: "Kentang Goreng", kategori: "Makanan", harga: 18000, stok: 15 },
    { kode: "D01", nama: "Air Mineral", kategori: "Minuman", harga: 8000, stok: 30 },
    { kode: "D02", nama: "Cola", kategori: "Minuman", harga: 12000, stok: 25 },
    { kode: "D03", nama: "Es Teh", kategori: "Minuman", harga: 10000, stok: 25 },
    { kode: "D04", nama: "Kopi Susu", kategori: "Minuman", harga: 15000, stok: 20 },
    { kode: "P01", nama: "Paket Popcorn + Cola", kategori: "Paket", harga: 30000, stok: 15 },
    { kode: "P02", nama: "Paket Hot Dog + Es Teh", kategori: "Paket", harga: 29000, stok: 15 }
];

// Keranjang pesanan yang akan terus berubah selama program berjalan.
const keranjang: ItemKeranjang[] = [];

// Konstanta tarif.
const TARIF_PAJAK: number = 10;
const BIAYA_LAYANAN: number = 3000;

// ======================================================
// FUNGSI INPUT
// ======================================================

// Fungsi untuk menerima input dari pengguna.
function tanya(pertanyaan: string): Promise<string> {
    return new Promise((resolve) => {
        terminal.question(pertanyaan, (jawaban: string) => {
            resolve(jawaban.trim());
        });
    });
}

// Fungsi untuk mengubah input menjadi angka.
function inputAngka(teks: string): number {
    return Number(teks);
}

// FUNGSI FORMAT

// Fungsi untuk memformat angka menjadi Rupiah.
function formatRupiah(angka: number): string {
    return "Rp" + angka.toLocaleString("id-ID");
}

// Fungsi untuk membuat garis pemisah.
function garis(karakter: string = "-", panjang: number = 50): string {
    return karakter.repeat(panjang);
}

// Fungsi untuk membuat nomor pesanan acak.
function buatNomorPesanan(): string {
    const angka: number = Math.floor(100000 + Math.random() * 900000);
    return "FNB-" + angka;
}

// FUNGSI PERHITUNGAN

// Fungsi untuk menghitung subtotal seluruh item di keranjang.
function hitungSubtotal(): number {
    let subtotal: number = 0;

    for (const item of keranjang) {
        subtotal += item.harga * item.jumlah;
    }

    return subtotal;
}

// Fungsi untuk menghitung jumlah seluruh porsi di keranjang.
function hitungJumlahPorsi(): number {
    let jumlah: number = 0;

    for (const item of keranjang) {
        jumlah += item.jumlah;
    }

    return jumlah;
}

// Fungsi untuk menghitung seluruh biaya pesanan.
function hitungRincian(adalahMember: boolean): Rincian {
    const subtotal: number = hitungSubtotal();
    const jumlahPorsi: number = hitungJumlahPorsi();
    let diskonPersen: number = 0;

    // Menentukan diskon berdasarkan status member, subtotal, dan jumlah porsi.
    if (adalahMember) {
        diskonPersen = jumlahPorsi >= 5 ? 15 : 10;
    } else if (subtotal >= 100000) {
        diskonPersen = 5;
    } else {
        diskonPersen = 0;
    }

    const nilaiDiskon: number = Math.round(subtotal * diskonPersen / 100);
    const setelahDiskon: number = subtotal - nilaiDiskon;
    const pajak: number = Math.round(setelahDiskon * TARIF_PAJAK / 100);
    const biayaLayanan: number = setelahDiskon > 0 ? BIAYA_LAYANAN : 0;
    const total: number = setelahDiskon + pajak + biayaLayanan;

    return {
        subtotal,
        diskonPersen,
        nilaiDiskon,
        setelahDiskon,
        pajak,
        biayaLayanan,
        total
    };
}

// Fungsi untuk menampilkan ringkasan biaya.
function tampilkanRincian(rincian: Rincian): void {
    console.log("\n" + garis("-"));
    console.log(`Subtotal        : ${formatRupiah(rincian.subtotal)}`);
    console.log(`Diskon (${rincian.diskonPersen}%).padEnd(16) + : -${formatRupiah(rincian.nilaiDiskon)}`);
    console.log(`Pajak (${TARIF_PAJAK}%).padEnd(16) + : ${formatRupiah(rincian.pajak)}`);
    console.log(`Biaya layanan   : ${formatRupiah(rincian.biayaLayanan)}`);
    console.log(garis("-"));
    console.log(`TOTAL BAYAR     : ${formatRupiah(rincian.total)}`);
    console.log(garis("-"));
}

// PROGRAM UTAMA
// ======================================================

async function main(): Promise<void> {
    let berjalan: boolean = true;

    console.log("\n" + garis("="));
    console.log("  PROGRAM PEMESANAN DAN PEMBAYARAN MAKANAN BIOSKOP");
    console.log(garis("="));

    // Perulangan menu utama sampai pengguna memilih keluar.
        while (berjalan) {
        console.log("\n=========== MENU UTAMA ===========");
        console.log("1. Lihat daftar pesanan");
        console.log("2. Tambah pesanan");
        console.log("3. Lihat keranjang");
        console.log("4. Ubah jumlah pesanan");
        console.log("5. Hapus pesanan");
        console.log("6. Checkout dan bayar");
        console.log("7. Lihat detail pesanan (berdasarkan kode)");
        console.log("8. Cari pesanan (kata kunci dan filter)");
        console.log("0. Keluar");

        const pilihan: string = await tanya("Pilih menu (0-8): ");

        switch (pilihan) {
            case "1":
                // Menampilkan seluruh pesanan di keranjang (Read semua data).
                tampilkanDaftarPesanan();
                break;

            case "2":
                // Menambah pesanan ke keranjang (Create).
                await prosesTambahPesanan();
                break;

            case "3":
                // Menampilkan isi keranjang pesanan.
                tampilkanKeranjang();
                break;

            case "4":
                // Mengubah jumlah pesanan (Update).
                await prosesUbahPesanan();
                break;

            case "5":
                // Menghapus pesanan dari keranjang (Delete).
                await prosesHapusPesanan();
                break;

            case "6":
                // Fitur belum tersedia, akan dibuat pada Progress 6.
                console.log("Fitur ini belum tersedia (Progress 6).");
                break;

            case "7":
                // Menampilkan detail satu pesanan berdasarkan kode (Read by ID).
                await prosesLihatDetailPesanan();
                break;

            case "8":
                // Mencari pesanan dengan kata kunci dan filter (Search).
                await prosesCariPesanan();
                break;

            case "0":
                if (keranjang.length > 0) {
                    const yakin: string = (
                        await tanya("Keranjang belum dibayar. Yakin keluar? (ya/tidak): ")
                    ).toLowerCase();

                    if (yakin !== "ya") {
                        break;
                    }
                }
                berjalan = false;
                break;

            default:
                console.log("Pilihan menu tidak valid.");
                break;
        }
    }

    console.log("\nTerima kasih telah menggunakan program ini.");
    terminal.close();
}
// Menjalankan fungsi utama dan menangani kesalahan.
main().catch((error: unknown) => {
    console.error("Terjadi kesalahan:", error);
    terminal.close();
});

interface HasilValidasi {
    valid: boolean;
    pesan: string;
}

// Fungsi untuk memeriksa bahwa teks yang diinput tidak kosong.
// Parameter : teks (isi input), namaField (nama kolom untuk pesan error).
// Return    : HasilValidasi.
function validasiTeksTidakKosong(teks: string, namaField: string): HasilValidasi {
    // trim() membuang spasi di awal/akhir, sehingga "   " juga dianggap kosong.
    if (teks.trim() === "") {
        return { valid: false, pesan: `${namaField} tidak boleh kosong.` };
    }

    return { valid: true, pesan: "" };
}

// Memastikan kode menu yang dimasukkan sudah ada di keranjang.
function validasiKodeItemKeranjang(kode: string): HasilValidasi {
    const cekKosong: HasilValidasi = validasiTeksTidakKosong(kode, "Kode menu");
    if (!cekKosong.valid) {
        return cekKosong;
    }

    const kodeNormal: string = kode.trim().toUpperCase();
    const ditemukan: boolean = keranjang.some(
        (item: ItemKeranjang) => item.kode === kodeNormal
    );
    if (!ditemukan) {
        return { valid: false, pesan: `Kode menu "${kode}" tidak ditemukan di keranjang.` };
    }

    return { valid: true, pesan: "" };
}

// Memeriksa apakah input kosong atau hanya berisi spasi, sehingga kolom dilewati.
function apakahInputDilewati(teks: string): boolean {
    return teks.trim() === "";
}

// Fungsi untuk memvalidasi jumlah pesanan terhadap stok yang tersedia.
// Pemeriksaan dilakukan berurutan dan berhenti di kesalahan pertama:
// kosong -> bukan angka -> negatif -> bukan bilangan bulat/nol -> melebihi stok.
// Parameter : teks (input jumlah), stokTersedia (batas maksimal jumlah).
// Return    : HasilValidasi.
function validasiJumlah(teks: string, stokTersedia: number): HasilValidasi {
    // 1. Tolak input kosong.
    if (teks.trim() === "") {
        return { valid: false, pesan: "Jumlah tidak boleh kosong." };
    }

    // Ubah teks menjadi angka; hasilnya NaN jika teks bukan angka (misal "abc").
    const angka: number = inputAngka(teks);

    // 2. Tolak input yang bukan angka.
    if (isNaN(angka)) {
        return { valid: false, pesan: "Jumlah harus berupa angka." };
    }

    // 3. Tolak nilai negatif.
    if (angka < 0) {
        return { valid: false, pesan: "Jumlah tidak boleh negatif." };
    }

    // 4. Tolak desimal (misal 1.5) atau nol; jumlah harus bilangan bulat minimal 1.
    //    Memakai dua kondisi digabung dengan operator logika ATAU (||) dan NOT (!).
    if (!Number.isInteger(angka) || angka === 0) {
        return { valid: false, pesan: "Jumlah harus bilangan bulat minimal 1." };
    }

    // 5. Tolak jumlah yang melebihi stok menu.
    if (angka > stokTersedia) {
        return { valid: false, pesan: `Jumlah melebihi stok (tersedia: ${stokTersedia}).` };
    }

    // Lolos semua pemeriksaan.
    return { valid: true, pesan: "" };
}

// Fungsi untuk bertanya ya/tidak dan mengulang sampai jawaban valid.
// Parameter : pertanyaan (teks yang ditampilkan ke pengguna).
// Return    : true jika menjawab y/ya, false jika menjawab n/tidak.
async function tanyaYaTidak(pertanyaan: string): Promise<boolean> {
    let jawabanValid: boolean = false;
    let hasil: boolean = false;

    // Ulangi pertanyaan sampai pengguna menjawab y atau n.
    while (!jawabanValid) {
        const jawaban: string = (await tanya(pertanyaan)).toLowerCase();

        if (jawaban === "y" || jawaban === "ya") {
            hasil = true;
            jawabanValid = true;
        } else if (jawaban === "n" || jawaban === "tidak") {
            hasil = false;
            jawabanValid = true;
        } else {
            // Jawaban lain ditolak, pertanyaan diulang pada putaran berikutnya.
            console.log("Jawaban tidak valid. Ketik y atau n.");
        }
    }

    return hasil;
}

// Fungsi untuk mencari menu berdasarkan kode (tidak peka huruf besar/kecil).
// Parameter : kode (misal "m01" atau "M01").
// Return    : objek MenuItem jika ditemukan, undefined jika tidak ada.
function cariMenuByKode(kode: string): MenuItem | undefined {
    // toUpperCase() membuat "m01" tetap cocok dengan kode "M01" di daftarMenu.
    return daftarMenu.find((menu) => menu.kode === kode.toUpperCase());
}

// Fungsi untuk memeriksa duplikasi ID (kode menu) di keranjang.
// Parameter : kode (kode menu yang akan ditambahkan).
// Return    : true jika kode sudah ada di keranjang, false jika belum.
function apakahKodeSudahAdaDiKeranjang(kode: string): boolean {
    // findIndex mengembalikan -1 jika tidak ada item yang cocok.
    return keranjang.findIndex((item) => item.kode === kode) !== -1;
}

// Fungsi untuk menambahkan item baru ke keranjang (operasi Create).
// Parameter : menu (menu yang dipilih), jumlah (jumlah porsi yang sudah tervalidasi).
// Return    : item yang baru disimpan, agar bisa ditampilkan sebagai konfirmasi.
function tambahKeKeranjang(menu: MenuItem, jumlah: number): ItemKeranjang {
    // Menyalin data yang dibutuhkan dari menu ke bentuk item keranjang.
    const itemBaru: ItemKeranjang = {
        kode: menu.kode,
        nama: menu.nama,
        harga: menu.harga,
        kategori: menu.kategori,
        jumlah: jumlah
    };

    // push() menambahkan item baru ke akhir array keranjang.
    keranjang.push(itemBaru);
    return itemBaru;
}

// Fungsi untuk menghitung subtotal satu item (harga x jumlah).
function hitungSubtotalItem(item: ItemKeranjang): number {
    return item.harga * item.jumlah;
}

// Fungsi untuk menampilkan daftar kode menu ringkas sebagai panduan input.
// (Tampilan daftar menu lengkap dibuat pada Progress 4.)
function tampilkanPilihanKode(): void {
    console.log("\nKode menu yang tersedia:");

    // Perulangan for...of untuk menampilkan setiap menu satu per satu.
    for (const menu of daftarMenu) {
        // padEnd() merapikan kolom agar sejajar.
        console.log(
            `  ${menu.kode.padEnd(4)} ${menu.nama.padEnd(24)} ${formatRupiah(menu.harga).padEnd(10)} (stok: ${menu.stok})`
        );
    }
}

// Fungsi untuk menampilkan pesan konfirmasi setelah item berhasil ditambahkan.
function tampilkanItemDitambahkan(item: ItemKeranjang): void {
    console.log(`Berhasil menambahkan ${item.jumlah} x ${item.nama} (${formatRupiah(hitungSubtotalItem(item))}).`);
}

// Fungsi untuk menampilkan rincian satu item keranjang.
function tampilkanItemKeranjang(item: ItemKeranjang, label: string): void {
    console.log(`\n${label}:`);
    console.log(`Kode    : ${item.kode}`);
    console.log(`Nama    : ${item.nama}`);
    console.log(`Kategori: ${item.kategori}`);
    console.log(`Harga   : ${formatRupiah(item.harga)}`);
    console.log(`Jumlah  : ${item.jumlah}`);
    console.log(`Subtotal: ${formatRupiah(hitungSubtotalItem(item))}`);
}

// Fungsi untuk menampilkan ringkasan singkat isi keranjang.
// (Tampilan keranjang lengkap dibuat pada Progress 4.)
function tampilkanRingkasanKeranjang(): void {
    console.log(`\nIsi keranjang: ${keranjang.length} jenis item | Subtotal: ${formatRupiah(hitungSubtotal())}`);
}

// Fungsi untuk menampilkan seluruh item di keranjang.
function tampilkanKeranjang(): void {
    console.log("\n=========== ISI KERANJANG ===========");

    if (keranjang.length === 0) {
        console.log("Keranjang masih kosong.");
        return;
    }

    console.log("Kode".padEnd(8) + "Nama".padEnd(26) + "Harga".padEnd(14) + "Jumlah".padEnd(10) + "Subtotal");
    console.log(garis("-", 72));

    for (const item of keranjang) {
        console.log(
            item.kode.padEnd(8) + item.nama.padEnd(26) +
            formatRupiah(item.harga).padEnd(14) + String(item.jumlah).padEnd(10) +
            formatRupiah(hitungSubtotalItem(item))
        );
    }

    console.log(garis("-", 72));
    console.log(`Total jenis item: ${keranjang.length} | Subtotal: ${formatRupiah(hitungSubtotal())}`);
}

// Fungsi untuk mengubah jumlah item yang sudah ada di keranjang.
function ubahJumlahItem(indeks: number, jumlah: number): void {
    keranjang[indeks]!.jumlah = jumlah;
}

// Fungsi utama fitur Create: menambah item ke keranjang dengan validasi.
// Alur tiap putaran: pilih kode -> validasi kode -> cek duplikat dan stok
// -> input jumlah -> validasi jumlah -> simpan -> tanya tambah lagi.
// Jika ada validasi yang gagal, pesan ditampilkan lalu putaran diulang dari awal.
async function prosesTambahPesanan(): Promise<void> {
    // Penanda apakah pengguna masih ingin menambah item.
    let lanjut: boolean = true;

    console.log("\n=========== TAMBAH PESANAN ===========");

    // Ulangi penambahan sampai pengguna batal atau tidak ingin menambah lagi.
    while (lanjut) {
        tampilkanPilihanKode();
        const kodeInput: string = await tanya("\nMasukkan kode menu (0 = batal): ");

        // Keluar dari fitur jika pengguna memilih batal.
        if (kodeInput === "0") {
            break;
        }

        // Validasi 1: kode tidak boleh kosong.
        const cekKode: HasilValidasi = validasiTeksTidakKosong(kodeInput, "Kode menu");
        if (!cekKode.valid) {
            console.log(cekKode.pesan);
            continue; // kembali ke awal perulangan (minta kode lagi)
        }

        // Validasi 2: kode harus ada di daftar menu.
        const menu: MenuItem | undefined = cariMenuByKode(kodeInput);
        if (menu === undefined) {
            console.log(`Kode menu "${kodeInput}" tidak ditemukan.`);
            continue;
        }

        // Validasi 3: tolak duplikasi ID, menu yang sudah ada di keranjang tidak boleh ditambah dua kali.
        if (apakahKodeSudahAdaDiKeranjang(menu.kode)) {
            console.log(`${menu.nama} sudah ada di keranjang. Gunakan menu "Ubah jumlah pesanan".`);
            continue;
        }

        // Validasi 4: menu yang stoknya habis tidak bisa dipesan.
        if (menu.stok <= 0) {
            console.log(`Stok ${menu.nama} habis.`);
            continue;
        }

        // Input jumlah, lalu validasi 5: jumlah harus angka bulat valid dan tidak melebihi stok.
        const jumlahInput: string = await tanya(`Jumlah ${menu.nama} (stok ${menu.stok}): `);
        const cekJumlah: HasilValidasi = validasiJumlah(jumlahInput, menu.stok);
        if (!cekJumlah.valid) {
            console.log(cekJumlah.pesan);
            continue;
        }

        // Semua validasi lolos: simpan item ke keranjang dan tampilkan konfirmasi.
        const itemBaru: ItemKeranjang = tambahKeKeranjang(menu, inputAngka(jumlahInput));
        tampilkanItemDitambahkan(itemBaru);

        // Tanya apakah ingin menambah item lain (jawaban y/n sudah divalidasi).
        lanjut = await tanyaYaTidak("Tambah item lain? (y/n): ");
    }

    // Tampilkan ringkasan keranjang setelah selesai menambah.
    tampilkanRingkasanKeranjang();
}

// Fungsi untuk menentukan label status stok dari jumlah stok sebuah menu.
// Parameter : stok (jumlah stok menu).
// Return    : teks status ("Habis", "Menipis", atau "Tersedia").
function tentukanStatusStok(stok: number): string {
    // Stok 0 atau kurang berarti menu tidak bisa dipesan.
    if (stok <= 0) {
        return "Habis";
    } else if (stok <= 5) {
        // Stok 1 sampai 5 dianggap hampir habis.
        return "Menipis";
    }

    // Selain itu stok dianggap aman.
    return "Tersedia";
}

// Fungsi untuk menampilkan seluruh data menu dalam bentuk tabel rapi di terminal.
// Jika data menu kosong, ditampilkan pesan khusus.
function tampilkanDaftarMenu(): void {
    console.log("\n=========== DAFTAR MENU ===========");

    // Kasus tepi: tidak ada data menu sama sekali.
    if (daftarMenu.length === 0) {
        console.log("Daftar menu masih kosong.");
        return;
    }

    // Penanda total stok seluruh menu (diisi di dalam perulangan).
    let totalStok: number = 0;

    // Judul kolom tabel; padEnd() membuat setiap kolom sejajar.
    console.log(garis("=", 72));
    console.log(
        "No".padEnd(4) + "Kode".padEnd(6) + "Nama".padEnd(26) +
        "Kategori".padEnd(10) + "Harga".padEnd(12) + "Stok".padEnd(6) + "Status"
    );
    console.log(garis("-", 72));

    // Perulangan for biasa: indeks i dipakai untuk membuat nomor urut.
    for (let i: number = 0; i < daftarMenu.length; i++) {
        // Mengambil satu menu pada posisi ke-i.
        const menu: MenuItem = daftarMenu[i]!;

        // Menampilkan satu baris data menu.
        console.log(
            String(i + 1).padEnd(4) + menu.kode.padEnd(6) + menu.nama.padEnd(26) +
            menu.kategori.padEnd(10) + formatRupiah(menu.harga).padEnd(12) +
            String(menu.stok).padEnd(6) + tentukanStatusStok(menu.stok)
        );

        // Compound assignment: menambahkan stok menu ini ke total stok.
        totalStok += menu.stok;
    }

    // Ringkasan di bawah tabel.
    console.log(garis("=", 72));
    console.log(`Total ${daftarMenu.length} menu | Total stok: ${totalStok}`);
}

// Fungsi untuk menampilkan detail lengkap satu menu.
// Parameter : menu (data menu yang ditemukan), posisi (urutan menu di daftar, mulai dari 1).
// Return    : tidak ada (void).
function tampilkanDetailMenu(menu: MenuItem, posisi: number): void {
    // Keterangan tambahan ditentukan dari kategori menu memakai switch.
    let keterangan: string = "";
    switch (menu.kategori) {
        case "Makanan":
            keterangan = "Camilan untuk menemani film.";
            break;
        case "Minuman":
            keterangan = "Minuman penyegar saat menonton.";
            break;
        case "Paket":
            keterangan = "Paket hemat gabungan makanan dan minuman.";
            break;
        default:
            // Kategori di luar tiga kategori di atas.
            keterangan = "-";
            break;
    }

    // Status ketersediaan ditentukan dengan if bersarang (nested).
    let status: string = "";
    if (menu.stok > 0) {
        if (menu.stok <= 5) {
            // Stok masih ada tetapi hampir habis.
            status = `Tersedia, stok menipis (${menu.stok})`;
        } else {
            status = `Tersedia (${menu.stok})`;
        }
    } else {
        status = "Habis";
    }

    // Menampilkan seluruh properti menu.
    console.log("\n------------- DETAIL MENU -------------");
    console.log(`Urutan di daftar : ${posisi}`);
    console.log(`Kode             : ${menu.kode}`);
    console.log(`Nama             : ${menu.nama}`);
    console.log(`Kategori         : ${menu.kategori}`);
    console.log(`Harga            : ${formatRupiah(menu.harga)}`);
    console.log(`Status stok      : ${status}`);
    console.log(`Keterangan       : ${keterangan}`);
    console.log(garis("-", 41));
}

// ======================================================
// FITUR READ (BERFOKUS PADA PESANAN / KERANJANG)
// ======================================================
// File ini hanya berisi bagian Read dari index.ts.
// Tempelkan ke index.ts (setelah fungsi pendukung) agar bisa dijalankan.
//
// Bergantung pada bagian lain di index.ts:
//   Tipe     : ItemKeranjang (wajib punya field kategori), MenuItem, HasilValidasi
//   Data     : keranjang
//   Input    : tanya, tanyaYaTidak
//   Format   : formatRupiah, garis
//   Hitung   : hitungSubtotal, hitungJumlahPorsi, hitungSubtotalItem
//   Lainnya  : cariMenuByKode, tampilkanKeranjang,
//              validasiKodeItemKeranjang, cariIndeksItemKeranjang
//
// Pemanggilan di menu utama (switch pilihan):
//   case "1": tampilkanDaftarPesanan(); break;
//   case "7": await prosesLihatDetailPesanan(); break;
// ======================================================

// Fungsi untuk menampilkan seluruh pesanan di keranjang dalam bentuk tabel (Read semua data).
// Jika belum ada pesanan, ditampilkan pesan khusus.
function tampilkanDaftarPesanan(): void {
    console.log("\n=========== DAFTAR PESANAN ===========");

    // Kasus tepi: belum ada pesanan sama sekali.
    if (keranjang.length === 0) {
        console.log("Belum ada pesanan. Tambahkan pesanan lewat menu 2.");
        return;
    }

    // Judul kolom tabel; padEnd() membuat setiap kolom sejajar.
    console.log(garis("=", 78));
    console.log(
        "No".padEnd(4) + "Kode".padEnd(6) + "Nama".padEnd(26) + "Kategori".padEnd(10) +
        "Harga".padEnd(12) + "Jml".padEnd(5) + "Subtotal"
    );
    console.log(garis("-", 78));

    // Perulangan for biasa: indeks i dipakai untuk membuat nomor urut.
    for (let i: number = 0; i < keranjang.length; i++) {
        const item: ItemKeranjang = keranjang[i]!;

        console.log(
            String(i + 1).padEnd(4) + item.kode.padEnd(6) + item.nama.padEnd(26) +
            item.kategori.padEnd(10) + formatRupiah(item.harga).padEnd(12) +
            String(item.jumlah).padEnd(5) + formatRupiah(hitungSubtotalItem(item))
        );
    }

    // Ringkasan di bawah tabel.
    console.log(garis("=", 78));
    console.log(
        `Total ${keranjang.length} jenis pesanan | Total porsi: ${hitungJumlahPorsi()} | Subtotal: ${formatRupiah(hitungSubtotal())}`
    );
}

// Fungsi untuk menampilkan detail lengkap satu pesanan.
// Parameter : item (pesanan yang ditemukan), posisi (urutan pesanan di keranjang, mulai dari 1).
// Return    : tidak ada (void).
function tampilkanDetailPesanan(item: ItemKeranjang, posisi: number): void {
    // Keterangan tambahan ditentukan dari kategori pesanan memakai switch.
    let keterangan: string = "";
    switch (item.kategori) {
        case "Makanan":
            keterangan = "Camilan untuk menemani film.";
            break;
        case "Minuman":
            keterangan = "Minuman penyegar saat menonton.";
            break;
        case "Paket":
            keterangan = "Paket hemat gabungan makanan dan minuman.";
            break;
        default:
            // Kategori di luar tiga kategori di atas.
            keterangan = "-";
            break;
    }

    // Status pesanan terhadap stok menu ditentukan dengan if bersarang (nested).
    const menu: MenuItem | undefined = cariMenuByKode(item.kode);
    let statusStok: string = "";
    if (menu === undefined) {
        statusStok = "Data menu tidak ditemukan";
    } else {
        if (item.jumlah > menu.stok) {
            // Jumlah yang dipesan lebih besar dari stok yang ada.
            statusStok = `Melebihi stok (stok menu: ${menu.stok})`;
        } else {
            statusStok = `Aman, ${tentukanStatusStok(menu.stok)} (stok menu: ${menu.stok})`;
        }
    }

    // Porsi pesanan ini terhadap seluruh subtotal keranjang.
    const subtotalItem: number = hitungSubtotalItem(item);
    const persenKeranjang: number = Math.round(subtotalItem * 100 / hitungSubtotal());

    // Menampilkan seluruh properti pesanan.
    console.log("\n------------- DETAIL PESANAN -------------");
    console.log(`Urutan di keranjang : ${posisi}`);
    console.log(`Kode                : ${item.kode}`);
    console.log(`Nama                : ${item.nama}`);
    console.log(`Kategori            : ${item.kategori}`);
    console.log(`Harga satuan        : ${formatRupiah(item.harga)}`);
    console.log(`Jumlah dipesan      : ${item.jumlah}`);
    console.log(`Subtotal            : ${formatRupiah(subtotalItem)} (${persenKeranjang}% dari keranjang)`);
    console.log(`Status stok         : ${statusStok}`);
    console.log(`Keterangan          : ${keterangan}`);
    console.log(garis("-", 45));
}

// Fungsi utama fitur Read detail: meminta kode pesanan lalu menampilkan detailnya.
// Alur: cek keranjang kosong -> input kode -> validasi -> cari indeks -> tampilkan -> tanya ulang.
async function prosesLihatDetailPesanan(): Promise<void> {
    console.log("\n=========== DETAIL PESANAN ===========");

    // Kasus tepi: belum ada pesanan yang bisa dilihat.
    if (keranjang.length === 0) {
        console.log("Keranjang masih kosong. Tambahkan pesanan lewat menu 2.");
        return;
    }

    // Penanda apakah pengguna sudah selesai melihat detail.
    let selesai: boolean = false;

    // Perulangan while: diulang sampai pengguna batal atau tidak ingin lanjut.
    while (!selesai) {
        tampilkanKeranjang();
        const kodeInput: string = await tanya("\nMasukkan kode pesanan (0 = batal): ");

        // Pengguna memilih batal, hentikan perulangan.
        if (kodeInput === "0") {
            selesai = true;
            continue;
        }

        // Validasi: kode tidak kosong dan ada di keranjang (huruf besar/kecil tidak berpengaruh).
        const cekKode: HasilValidasi = validasiKodeItemKeranjang(kodeInput);
        if (!cekKode.valid) {
            console.log(cekKode.pesan);
            continue;
        }

        // Kode valid: cari posisinya lalu tampilkan detail (indeks + 1 agar urutan mulai dari 1).
        const indeks: number = cariIndeksItemKeranjang(kodeInput);
        tampilkanDetailPesanan(keranjang[indeks]!, indeks + 1);

        // Tanya apakah ingin melihat pesanan lain; jawaban "tidak" mengakhiri perulangan.
        const lagi: boolean = await tanyaYaTidak("Lihat detail pesanan lain? (y/n): ");
        selesai = !lagi;
    }
}

// Fungsi utama fitur Update: mengubah jumlah pesanan di keranjang.
// Alur: cek keranjang kosong -> tampilkan keranjang -> input kode -> validasi
// -> tampilkan data lama -> input jumlah baru (Enter = lewati) -> validasi -> simpan.
async function prosesUbahPesanan(): Promise<void> {
    console.log("\n=========== UBAH JUMLAH PESANAN ===========");

    // Kasus tepi: tidak ada pesanan yang bisa diubah.
    if (keranjang.length === 0) {
        console.log("Keranjang masih kosong. Tambahkan pesanan lewat menu 2.");
        return;
    }

    // Penanda apakah pengguna sudah selesai mengubah pesanan.
    let selesai: boolean = false;

    // Perulangan while: diulang sampai pengguna batal atau tidak ingin lanjut.
    while (!selesai) {
        tampilkanKeranjang();
        const kodeInput: string = await tanya("\nMasukkan kode menu yang diubah (0 = batal): ");

        // Pengguna memilih batal, hentikan perulangan.
        if (kodeInput === "0") {
            selesai = true;
            continue;
        }

        // Validasi kode: tidak kosong dan ada di keranjang.
        const cekKode: HasilValidasi = validasiKodeItemKeranjang(kodeInput);
        if (!cekKode.valid) {
            console.log(cekKode.pesan);
            continue;
        }

        // Ambil item yang akan diubah, lalu tampilkan data lamanya.
        const indeks: number = keranjang.findIndex(
            (item: ItemKeranjang) => item.kode === kodeInput.trim().toUpperCase()
        );
        const item = keranjang[indeks];
        if (item === undefined) {
            console.log("Item tidak ditemukan di keranjang.");
            continue;
        }
        tampilkanItemKeranjang(item, "DATA LAMA");

        // Input jumlah baru; mengosongkan input berarti kolom dilewati (tidak diubah).
        // Fungsi untuk mengambil stok menu berdasarkan kode
        function ambilStokMenu(kode: string): number {
            // Asumsi: ada array/list menu yang berisi data stok, misal: daftarMenu
            // Ganti dengan logika sesuai struktur data menu di aplikasi Anda
            const menu = daftarMenu.find((m: any) => m.kode === kode);
            return menu ? menu.stok : 0;
        }
        const stok: number = ambilStokMenu(item.kode);
        const jumlahInput: string = await tanya(
            `Jumlah baru (stok ${stok}, kosongkan untuk melewati): `
        );

        if (apakahInputDilewati(jumlahInput)) {
            // Kolom dilewati: data tetap seperti semula.
            console.log("Jumlah tidak diubah.");
        } else {
            // Validasi jumlah baru: angka bulat valid dan tidak melebihi stok.
            const cekJumlah: HasilValidasi = validasiJumlah(jumlahInput, stok);
            if (!cekJumlah.valid) {
                console.log(cekJumlah.pesan);
                continue; // ulangi dari awal tanpa mengubah data
            }

            // Simpan jumlah baru ke keranjang (operasi Update).
            const jumlahLama: number = item.jumlah;
            ubahJumlahItem(indeks, inputAngka(jumlahInput));
            console.log(`Jumlah ${item.nama} diubah dari ${jumlahLama} menjadi ${item.jumlah}.`);
            tampilkanItemKeranjang(keranjang[indeks]!, "DATA BARU");
        }

        // Tanya apakah ingin mengubah pesanan lain; jawaban "tidak" mengakhiri perulangan.
        selesai = !(await tanyaYaTidak("Ubah pesanan lain? (y/n): "));
    }

    // Tampilkan ringkasan keranjang setelah selesai mengubah.
    tampilkanRingkasanKeranjang();
}

// ======================================================
// BLOK DELETE: HAPUS PESANAN BERDASARKAN KODE (ID)
// Branch: feature/delete-pesanan
// ======================================================

// Fungsi utama fitur Delete: menghapus satu item dari keranjang dengan konfirmasi.
// Alur: cek keranjang kosong -> tampilkan keranjang -> input kode -> validasi
// -> tampilkan data -> konfirmasi (y/n) -> hapus dengan splice.
function cariIndeksItemKeranjang(kode: string): number {
    const kodeNormal: string = kode.trim().toUpperCase();
    return keranjang.findIndex((item: ItemKeranjang) => item.kode === kodeNormal);
}

function hapusItemKeranjang(indeks: number): ItemKeranjang {
    return keranjang.splice(indeks, 1)[0]!;
}

async function prosesHapusPesanan(): Promise<void> {
    console.log("\n=========== HAPUS PESANAN ===========");

    // Kasus tepi: tidak ada pesanan yang bisa dihapus.
    if (keranjang.length === 0) {
        console.log("Keranjang masih kosong. Tidak ada pesanan yang bisa dihapus.");
        return;
    }

    // Penanda apakah pengguna sudah selesai menghapus pesanan.
    let selesai: boolean = false;

    // Perulangan while: diulang sampai pengguna batal, keranjang habis, atau tidak ingin lanjut.
    while (!selesai) {
        tampilkanKeranjang();
        const kodeInput: string = await tanya("\nMasukkan kode menu yang dihapus (0 = batal): ");

        // Pengguna memilih batal, hentikan perulangan.
        if (kodeInput === "0") {
            selesai = true;
            continue;
        }

        // Validasi kode: tidak kosong dan ada di keranjang.
        const cekKode: HasilValidasi = validasiKodeItemKeranjang(kodeInput);
        if (!cekKode.valid) {
            console.log(cekKode.pesan);
            continue;
        }

        // Ambil item yang akan dihapus, lalu tampilkan datanya sebelum konfirmasi.
        const indeks: number = cariIndeksItemKeranjang(kodeInput);
        const item: ItemKeranjang | undefined = keranjang[indeks];
        if (item === undefined) {
            console.log("Kode menu tidak ditemukan di keranjang.");
            continue;
        }
        tampilkanItemKeranjang(item, "DATA YANG AKAN DIHAPUS");

        // Konfirmasi (y/n); jawaban lain ditolak dan pertanyaan diulang.
        const yakin: boolean = await tanyaYaTidak(`Yakin hapus ${item.nama} dari keranjang? (y/n): `);

        if (yakin) {
            // Hapus dari array dengan splice, lalu tampilkan konfirmasi.
            const terhapus: ItemKeranjang = hapusItemKeranjang(indeks);
            console.log(`${terhapus.nama} berhasil dihapus dari keranjang.`);
        } else {
            console.log("Penghapusan dibatalkan. Keranjang tidak berubah.");
        }

        // Jika keranjang sudah habis, tidak ada yang bisa dihapus lagi.
        if (keranjang.length === 0) {
            console.log("Keranjang sekarang kosong.");
            selesai = true;
        } else {
            // Tanya apakah ingin menghapus pesanan lain.
            selesai = !(await tanyaYaTidak("Hapus pesanan lain? (y/n): "));
        }
    }

    // Tampilkan ringkasan keranjang setelah selesai menghapus.
    tampilkanRingkasanKeranjang();
}

// ======================================================================
// PROGRESS 6 - BRANCH 2 : feature/search-input   (ANGGOTA 2)
// Isi: input dan validasi kriteria pencarian dari pengguna.
// Fungsi: pilihKategoriPencarian, inputBatasHarga
//
// CARA PAKAI: salin kode di bawah garis "KODE" ke src/index.ts, tepat di antara
//   // [BRANCH 2] ...   dan   // [AKHIR BRANCH 2]
// Commit per fungsi (kecil dan sering), jangan sekaligus.
// Hanya memakai fungsi yang sudah ada (tanya, inputAngka, apakahInputDilewati),
// sehingga bisa dikompilasi sendiri.
// ======================================================================
// ======================== KODE ========================

// Fungsi untuk meminta pengguna memilih filter kategori; diulang sampai pilihan valid.
// Return    : nama kategori, atau "" jika pengguna memilih semua kategori.
async function pilihKategoriPencarian(): Promise<string> {
    // undefined berarti pengguna belum memberi pilihan yang valid.
    let kategori: string | undefined = undefined;

    // Ulangi pertanyaan selama pilihan belum valid.
    while (kategori === undefined) {
        console.log("\nFilter kategori:");
        console.log("  1. Semua kategori");
        console.log("  2. Makanan");
        console.log("  3. Minuman");
        console.log("  4. Paket");
        const pilihan: string = await tanya("Pilih kategori (1-4): ");

        // switch memetakan nomor pilihan menjadi nama kategori.
        switch (pilihan) {
            case "1":
                kategori = "";
                break;
            case "2":
                kategori = "Makanan";
                break;
            case "3":
                kategori = "Minuman";
                break;
            case "4":
                kategori = "Paket";
                break;
            default:
                // Pilihan di luar 1-4 ditolak, perulangan berlanjut.
                console.log("Pilihan kategori tidak valid. Ketik angka 1-4.");
                break;
        }
    }

    return kategori;
}

// Fungsi untuk meminta batas harga (minimum atau maksimum) dengan validasi.
// Menekan Enter tanpa mengetik berarti batas dilewati dan memakai nilaiDefault.
// Parameter : label (nama batas untuk pertanyaan), nilaiDefault (nilai jika dilewati).
// Return    : angka batas harga yang valid.
async function inputBatasHarga(label: string, nilaiDefault: number): Promise<number> {
    let hasil: number = nilaiDefault;
    let valid: boolean = false;

    // Ulangi sampai input valid atau dilewati.
    while (!valid) {
        const teks: string = await tanya(`${label} (Enter = lewati): `);

        if (apakahInputDilewati(teks)) {
            // Kolom dilewati: pakai nilai default.
            valid = true;
        } else if (isNaN(inputAngka(teks))) {
            // Input bukan angka.
            console.log("Harga harus berupa angka.");
        } else if (inputAngka(teks) < 0) {
            // Harga tidak boleh negatif.
            console.log("Harga tidak boleh negatif.");
        } else {
            // Input lolos semua pemeriksaan.
            hasil = inputAngka(teks);
            valid = true;
        }
    }

    return hasil;
}

// kategori berisi "" jika pengguna tidak memfilter kategori.
interface KriteriaCari {
    kataKunci: string;
    kategori: string;
    hargaMin: number;
    hargaMaks: number;
}

// Meminta pengguna memilih kategori pencarian menu (kosong berarti semua kategori).
async function pilihKategoriPencarianMenu(): Promise<string> {
    console.log("Kategori: 1. Makanan | 2. Minuman | 3. Paket | 0. Semua");

    while (true) {
        const pilihan: string = await tanya("Pilih kategori (0-3): ");

        switch (pilihan) {
            case "1":
                return "Makanan";
            case "2":
                return "Minuman";
            case "3":
                return "Paket";
            case "0":
            case "":
                return "";
            default:
                console.log("Pilihan kategori tidak valid. Masukkan angka 0 sampai 3.");
        }
    }
}

// Fungsi untuk memeriksa apakah nama atau kode menu memuat kata kunci.
// Pencarian tidak peka huruf besar/kecil ("POPcorn" cocok dengan "Popcorn Asin").
// Parameter : menu (data menu yang diperiksa), kataKunci (teks yang dicari).
// Return    : true jika cocok, false jika tidak.
function cocokKataKunciMenu(menu: MenuItem, kataKunci: string): boolean {
    if (kataKunci === "") {
        return true;
    }

    const kunci: string = kataKunci.toLowerCase();
    return menu.nama.toLowerCase().includes(kunci) || menu.kode.toLowerCase().includes(kunci);
}

// Fungsi untuk menyaring daftarMenu berdasarkan seluruh kriteria sekaligus.
function cariMenu(kriteria: KriteriaCariMenu): MenuItem[] {
    return daftarMenu.filter((menu: MenuItem) => {
        const cocokKategori: boolean = kriteria.kategori === "" || menu.kategori === kriteria.kategori;
        const cocokHarga: boolean = menu.harga >= kriteria.hargaMin && menu.harga <= kriteria.hargaMaks;
        return cocokKataKunciMenu(menu, kriteria.kataKunci) && cocokKategori && cocokHarga;
    });
}

// Menampilkan ringkasan hasil pencarian menu.
function tampilkanRingkasanHasilMenu(hasil: MenuItem[]): void {
    let totalHarga: number = 0;
    let nilaiStok: number = 0;

    for (const menu of hasil) {
        totalHarga += menu.harga;
        let nilai: number = menu.harga;
        nilai *= menu.stok;
        nilaiStok += nilai;
    }

    let rataRata: number = totalHarga;
    rataRata /= hasil.length;

    const daftarHarga: number[] = hasil.map((menu: MenuItem) => menu.harga);
    let selisih: number = Math.max(...daftarHarga);
    selisih -= Math.min(...daftarHarga);

    console.log(`Rata-rata harga : ${formatRupiah(Math.round(rataRata))}`);
    console.log(`Selisih harga   : ${formatRupiah(selisih)} (termahal - termurah)`);
    console.log(`Nilai stok      : ${formatRupiah(nilaiStok)}`);
}

// Menampilkan hasil pencarian menu beserta jumlah hasilnya.
function tampilkanHasilPencarianMenu(hasil: MenuItem[], kriteria: KriteriaCariMenu): void {
    const teksKata: string = kriteria.kataKunci === "" ? "(semua)" : kriteria.kataKunci;
    const teksKategori: string = kriteria.kategori === "" ? "semua" : kriteria.kategori;
    const teksMaks: string = kriteria.hargaMaks === Number.MAX_SAFE_INTEGER
        ? "tanpa batas"
        : formatRupiah(kriteria.hargaMaks);

    console.log("\n=========== HASIL PENCARIAN ===========");
    console.log(`Kata kunci : ${teksKata}`);
    console.log(`Kategori   : ${teksKategori}`);
    console.log(`Harga      : ${formatRupiah(kriteria.hargaMin)} s.d. ${teksMaks}`);

    if (hasil.length === 0) {
        console.log("\nTidak ada menu yang cocok dengan pencarian Anda.");
        return;
    }

    console.log(garis("=", 72));
    console.log(
        "No".padEnd(4) + "Kode".padEnd(6) + "Nama".padEnd(26) +
        "Kategori".padEnd(10) + "Harga".padEnd(12) + "Stok".padEnd(6) + "Status"
    );
    console.log(garis("-", 72));

    hasil.forEach((menu: MenuItem, indeks: number) => {
        console.log(
            String(indeks + 1).padEnd(4) + menu.kode.padEnd(6) + menu.nama.padEnd(26) +
            menu.kategori.padEnd(10) + formatRupiah(menu.harga).padEnd(12) +
            String(menu.stok).padEnd(6) + tentukanStatusStok(menu.stok)
        );

        if ((indeks + 1) % 5 === 0 && indeks + 1 < hasil.length) {
            console.log(garis("-", 72));
        }
    });

    console.log(garis("=", 72));
    console.log(`Ditemukan ${hasil.length} dari ${daftarMenu.length} menu.`);
    tampilkanRingkasanHasilMenu(hasil);
}

// Meminta batas harga menu; Enter memakai nilai bawaan.
async function inputBatasHargaMenu(label: string, nilaiBawaan: number): Promise<number> {
    while (true) {
        const teks: string = await tanya(`${label} (Enter = ${nilaiBawaan === Number.MAX_SAFE_INTEGER ? "tanpa batas" : formatRupiah(nilaiBawaan)}): `);

        if (teks === "") {
            return nilaiBawaan;
        }

        const harga: number = inputAngka(teks);
        if (Number.isSafeInteger(harga) && harga >= 0) {
            return harga;
        }

        console.log("Batas harga harus berupa bilangan bulat nonnegatif.");
    }
}

// kategori berisi "" jika pengguna tidak memfilter kategori.
// hargaMin/hargaMaks membatasi harga satuan pesanan.
interface KriteriaCari {
    kataKunci: string;
    kategori: string;
    hargaMin: number;
    hargaMaks: number;
}

// Meminta pengguna memilih kategori pencarian (kosong berarti semua kategori).
async function pilihKategoriPencarian(): Promise<string> {
    console.log("Kategori: 1. Makanan | 2. Minuman | 3. Paket | 0. Semua");

    while (true) {
        const pilihan: string = await tanya("Pilih kategori (0-3): ");

        switch (pilihan) {
            case "1":
                return "Makanan";
            case "2":
                return "Minuman";
            case "3":
                return "Paket";
            case "0":
            case "":
                return "";
            default:
                console.log("Pilihan kategori tidak valid. Masukkan angka 0 sampai 3.");
        }
    }
}

// Fungsi untuk memeriksa apakah nama atau kode pesanan memuat kata kunci.
// Pencarian tidak peka huruf besar/kecil ("POPcorn" cocok dengan "Popcorn Asin").
// Parameter : item (pesanan yang diperiksa), kataKunci (teks yang dicari).
// Return    : true jika cocok, false jika tidak.
function cocokKataKunci(item: ItemKeranjang, kataKunci: string): boolean {
    // Kata kunci kosong berarti pengguna tidak membatasi nama, jadi semua pesanan cocok.
    if (kataKunci === "") {
        return true;
    }

    // Ubah kedua sisi ke huruf kecil agar perbandingan tidak peka huruf besar/kecil.
    const kunci: string = kataKunci.toLowerCase();

    // includes() memeriksa apakah teks memuat kata kunci; || berarti cukup salah satu cocok.
    return item.nama.toLowerCase().includes(kunci) || item.kode.toLowerCase().includes(kunci);
}

// Fungsi untuk menyaring pesanan di keranjang berdasarkan seluruh kriteria sekaligus.
// Parameter : kriteria (kata kunci, kategori, rentang harga).
// Return    : array pesanan yang lolos semua kriteria (bisa kosong).
function cariPesanan(kriteria: KriteriaCari): ItemKeranjang[] {
    // filter() membuat array baru berisi pesanan yang fungsi di dalamnya bernilai true.
    return keranjang.filter((item: ItemKeranjang) => {
        // Kategori kosong berarti semua kategori diterima.
        const cocokKategori: boolean = kriteria.kategori === "" || item.kategori === kriteria.kategori;

        // Harga harus berada di dalam rentang minimum dan maksimum (kedua batas ikut dihitung).
        const cocokHarga: boolean = item.harga >= kriteria.hargaMin && item.harga <= kriteria.hargaMaks;

        // Pesanan lolos hanya jika kata kunci, kategori, DAN harga cocok (operator &&).
        return cocokKataKunci(item, kriteria.kataKunci) && cocokKategori && cocokHarga;
    });
}

// Fungsi untuk menampilkan ringkasan angka dari hasil pencarian (total porsi, total subtotal, rata-rata harga, selisih).
// Parameter : hasil (pesanan hasil pencarian, minimal 1 data).
// Return    : tidak ada (void).
function tampilkanRingkasanHasil(hasil: ItemKeranjang[]): void {
    let totalPorsi: number = 0;
    let totalSubtotal: number = 0;
    let totalHarga: number = 0;

    // for...of menjumlahkan porsi, subtotal, dan harga seluruh hasil.
    for (const item of hasil) {
        // Compound assignment +=: akumulasi total porsi dan total harga satuan.
        totalPorsi += item.jumlah;
        totalHarga += item.harga;

        // Compound assignment *=: subtotal satu pesanan = harga x jumlah.
        let nilai: number = item.harga;
        nilai *= item.jumlah;
        totalSubtotal += nilai;
    }

    // Compound assignment /=: rata-rata harga satuan = total harga dibagi jumlah hasil.
    let rataRata: number = totalHarga;
    rataRata /= hasil.length;

    // Compound assignment -=: selisih = harga termahal dikurangi harga termurah.
    const daftarHarga: number[] = hasil.map((item: ItemKeranjang) => item.harga);
    let selisih: number = Math.max(...daftarHarga);
    selisih -= Math.min(...daftarHarga);

    console.log(`Total porsi     : ${totalPorsi}`);
    console.log(`Total subtotal  : ${formatRupiah(totalSubtotal)}`);
    console.log(`Rata-rata harga : ${formatRupiah(Math.round(rataRata))}`);
    console.log(`Selisih harga   : ${formatRupiah(selisih)} (termahal - termurah)`);
}

// Fungsi untuk menampilkan hasil pencarian beserta jumlah hasilnya.
// Parameter : hasil (pesanan yang ditemukan), kriteria (untuk ringkasan pencarian).
// Return    : tidak ada (void).
function tampilkanHasilPencarian(hasil: ItemKeranjang[], kriteria: KriteriaCari): void {
    // Teks ringkasan kriteria; operator ternary dipakai agar tampilan lebih informatif.
    const teksKata: string = kriteria.kataKunci === "" ? "(semua)" : kriteria.kataKunci;
    const teksKategori: string = kriteria.kategori === "" ? "semua" : kriteria.kategori;
    const teksMaks: string = kriteria.hargaMaks === Number.MAX_SAFE_INTEGER
        ? "tanpa batas"
        : formatRupiah(kriteria.hargaMaks);

    console.log("\n=========== HASIL PENCARIAN PESANAN ===========");
    console.log(`Kata kunci : ${teksKata}`);
    console.log(`Kategori   : ${teksKategori}`);
    console.log(`Harga      : ${formatRupiah(kriteria.hargaMin)} s.d. ${teksMaks}`);

    // Kasus tepi: tidak ada pesanan yang cocok.
    if (hasil.length === 0) {
        console.log("\nTidak ada pesanan yang cocok dengan pencarian Anda.");
        return;
    }

    // Judul kolom tabel hasil.
    console.log(garis("=", 78));
    console.log(
        "No".padEnd(4) + "Kode".padEnd(6) + "Nama".padEnd(26) + "Kategori".padEnd(10) +
        "Harga".padEnd(12) + "Jml".padEnd(5) + "Subtotal"
    );
    console.log(garis("-", 78));

    // forEach menampilkan setiap hasil; indeks dipakai untuk nomor urut.
    hasil.forEach((item: ItemKeranjang, indeks: number) => {
        console.log(
            String(indeks + 1).padEnd(4) + item.kode.padEnd(6) + item.nama.padEnd(26) +
            item.kategori.padEnd(10) + formatRupiah(item.harga).padEnd(12) +
            String(item.jumlah).padEnd(5) + formatRupiah(hitungSubtotalItem(item))
        );

        // Operator % (sisa bagi): setiap kelipatan 5 baris diberi garis pemisah agar mudah dibaca.
        if ((indeks + 1) % 5 === 0 && indeks + 1 < hasil.length) {
            console.log(garis("-", 78));
        }
    });

    // Jumlah hasil ditampilkan di bawah tabel.
    console.log(garis("=", 78));
    console.log(`Ditemukan ${hasil.length} dari ${keranjang.length} pesanan.`);

    // Ringkasan angka dari hasil pencarian.
    tampilkanRingkasanHasil(hasil);
}

// Meminta batas harga; Enter memakai nilai bawaan dan input harus bilangan bulat nonnegatif.
async function inputBatasHarga(label: string, nilaiBawaan: number): Promise<number> {
    while (true) {
        const teks: string = await tanya(`${label} (Enter = ${nilaiBawaan === Number.MAX_SAFE_INTEGER ? "tanpa batas" : formatRupiah(nilaiBawaan)}): `);

        if (teks === "") {
            return nilaiBawaan;
        }

        const harga: number = inputAngka(teks);
        if (Number.isSafeInteger(harga) && harga >= 0) {
            return harga;
        }

        console.log("Batas harga harus berupa bilangan bulat nonnegatif.");
    }
}

// Fungsi utama fitur Search: meminta kriteria, mencari pesanan, menampilkan, lalu tanya cari lagi.
// Alur: cek keranjang kosong -> input kata kunci -> kategori -> rentang harga -> filter -> tampil.
async function prosesCariPesanan(): Promise<void> {
    console.log("\n=========== CARI PESANAN ===========");

    // Kasus tepi: tidak ada pesanan yang bisa dicari.
    if (keranjang.length === 0) {
        console.log("Keranjang masih kosong, tidak ada pesanan yang bisa dicari.");
        return;
    }

    // Penanda apakah pengguna ingin mencari lagi.
    let cariLagi: boolean = true;

    // do...while: pencarian dijalankan minimal satu kali, lalu diulang jika pengguna mau.
    do {
        const kataKunci: string = await tanya("Kata kunci nama/kode pesanan (Enter = semua): ");
        const kategori: string = await pilihKategoriPencarian();
        let hargaMin: number = await inputBatasHarga("Harga minimum", 0);
        let hargaMaks: number = await inputBatasHarga("Harga maksimum", Number.MAX_SAFE_INTEGER);

        // Jika batas terbalik (minimum > maksimum), kedua nilai ditukar agar pencarian tetap bermakna.
        if (hargaMin > hargaMaks) {
            console.log("Harga minimum lebih besar dari maksimum, kedua nilai ditukar otomatis.");
            const sementara: number = hargaMin;
            hargaMin = hargaMaks;
            hargaMaks = sementara;
        }

        // Kumpulkan seluruh input menjadi satu objek kriteria.
        const kriteria: KriteriaCari = { kataKunci, kategori, hargaMin, hargaMaks };

        // Jalankan pencarian lalu tampilkan hasilnya.
        const hasil: ItemKeranjang[] = cariPesanan(kriteria);
        tampilkanHasilPencarian(hasil, kriteria);

        // Tanya apakah ingin mencari lagi (jawaban y/n sudah divalidasi).
        cariLagi = await tanyaYaTidak("\nCari lagi? (y/n): ");
    } while (cariLagi);
}