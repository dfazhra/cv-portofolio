// ===== Penyimpanan sementara =====
let semuaRiwayat = [];
let kategoriAktif = "Semua";
let kataKunci = "";

// ===== Fungsi logika =====

// Menentukan label dan class warna berdasarkan skor keahlian
function tentukanLevel(skor) {
  if (skor >= 85) return { label: "Mahir", kelas: "mahir" };
  if (skor >= 70) return { label: "Menengah", kelas: "menengah" };
  return { label: "Dasar", kelas: "dasar" };
}

// Menghitung lama kegiatan. Jika tahunSelesai kosong/null, pakai tahun berjalan.
function hitungDurasi(tahunMulai, tahunSelesai) {
  const masihBerjalan = !tahunSelesai;
  const tahunAkhir = masihBerjalan ? new Date().getFullYear() : Number(tahunSelesai);
  const selisih = tahunAkhir - Number(tahunMulai);

  return {
    periode: `${tahunMulai} – ${masihBerjalan ? "Sekarang" : tahunSelesai}`,
    durasi: selisih < 1 ? "Kurang dari 1 tahun" : `${selisih} tahun`
  };
}

// ===== Fungsi bantu DOM =====

// Membuat elemen HTML lengkap dengan class dan teksnya
function buatElemen(tag, kelas, teks) {
  const elemen = document.createElement(tag);
  if (kelas) elemen.className = kelas;
  if (teks !== undefined) elemen.textContent = teks;
  return elemen;
}

// ===== Fungsi menampilkan data =====

function tampilkanProfil(profil) {
  document.title = `CV ${profil.nama}`;
  document.getElementById("nama").textContent = profil.nama;
  document.getElementById("tagline").textContent = profil.tagline;
  document.getElementById("nim").textContent = `NIM ${profil.nim}`;
  document.getElementById("tentang").textContent = profil.tentang;

  const email = document.getElementById("email");
  email.textContent = profil.email;
  email.href = `mailto:${profil.email}`;
}

function tampilkanKeahlian(keahlian) {
  const daftar = document.getElementById("daftar-keahlian");
  daftar.replaceChildren();

  keahlian.forEach((item) => {
    const level = tentukanLevel(item.skor);

    const baris = buatElemen("li", `keahlian ${level.kelas}`);
    const info = buatElemen("div", "keahlian-info");
    info.append(
      buatElemen("span", "keahlian-nama", item.nama),
      buatElemen("span", "badge", `${level.label} · ${item.skor}`)
    );

    const jalur = buatElemen("div", "progress");
    const bar = buatElemen("div", "progress-bar");
    bar.style.width = `${item.skor}%`;
    jalur.append(bar);

    baris.append(info, jalur);
    daftar.append(baris);
  });
}

function tampilkanRiwayat() {
  const wadah = document.getElementById("daftar-riwayat");
  wadah.replaceChildren();

  const hasil = semuaRiwayat.filter((item) => {
    const cocokKategori = kategoriAktif === "Semua" || item.kategori === kategoriAktif;
    const teks = `${item.judul} ${item.instansi} ${item.deskripsi}`.toLowerCase();
    return cocokKategori && teks.includes(kataKunci);
  });

  if (hasil.length === 0) {
    wadah.append(buatElemen("p", "kosong", "Tidak ada riwayat yang cocok."));
    return;
  }

  hasil.forEach((item) => {
    const waktu = hitungDurasi(item.tahun_mulai, item.tahun_selesai);

    const artikel = buatElemen("article", "riwayat");
    const kolomWaktu = buatElemen("div", "riwayat-waktu");
    kolomWaktu.append(
      buatElemen("span", "periode", waktu.periode),
      buatElemen("span", "durasi", waktu.durasi)
    );

    const kolomIsi = buatElemen("div", "riwayat-isi");
    kolomIsi.append(
      buatElemen("h3", "", item.judul),
      buatElemen("p", "instansi", `${item.instansi} · ${item.kategori}`),
      buatElemen("p", "", item.deskripsi)
    );

    artikel.append(kolomWaktu, kolomIsi);
    wadah.append(artikel);
  });
}

// ===== Tema gelap / terang =====

function terapkanTema(tema) {
  document.documentElement.dataset.tema = tema;
  document.getElementById("tombol-tema").textContent =
    tema === "gelap" ? "Mode Terang" : "Mode Gelap";
}

function gantiTema() {
  const temaBaru = document.documentElement.dataset.tema === "gelap" ? "terang" : "gelap";
  localStorage.setItem("tema", temaBaru);
  terapkanTema(temaBaru);
}

// ===== Memuat data.json =====

async function muatData() {
  try {
    const respons = await fetch("data.json");
    if (!respons.ok) throw new Error(`Status ${respons.status}`);
    const data = await respons.json();

    semuaRiwayat = data.riwayat;
    tampilkanProfil(data.profil);
    tampilkanKeahlian(data.keahlian);
    tampilkanRiwayat();
  } catch (error) {
    console.error(error);
    document.getElementById("nama").textContent = "Data gagal dimuat";
    const pesan = document.getElementById("pesan-error");
    pesan.textContent =
      "Periksa penulisan data.json, dan buka website lewat Live Server atau GitHub Pages.";
    pesan.hidden = false;
  }
}

// ===== Event listener =====

document.getElementById("filter").addEventListener("click", (event) => {
  const tombol = event.target.closest("button");
  if (!tombol) return;

  kategoriAktif = tombol.dataset.kategori;
  document.querySelectorAll("#filter button").forEach((item) => {
    item.setAttribute("aria-pressed", String(item === tombol));
  });
  tampilkanRiwayat();
});

document.getElementById("pencarian").addEventListener("input", (event) => {
  kataKunci = event.target.value.trim().toLowerCase();
  tampilkanRiwayat();
});

document.getElementById("tombol-tema").addEventListener("click", gantiTema);
document.getElementById("tombol-cetak").addEventListener("click", () => window.print());

// ===== Jalankan saat halaman dibuka =====

terapkanTema(localStorage.getItem("tema") || "terang");
muatData();
