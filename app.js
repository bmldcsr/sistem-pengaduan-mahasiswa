const STORAGE_KEY = "spm_fasilitas_data_v1";

// Daftar Akun Admin Demo
const ADMIN_ACCOUNTS = [
  { username: "admin", password: "admin123", nama: "Super Admin" },
  { username: "sarpras", password: "sarpras123", nama: "Admin Sarpras" }
];

const dataAwal = [
  {
    id: "FAS-1001",
    judul: "Koneksi WiFi Perpustakaan Sering Putus",
    kategori: "Jaringan WiFi & Listrik",
    lokasi: "Perpustakaan Lt. 2",
    deskripsi: "Sejak dua hari lalu jaringan WiFi kampus sering terputus saat jam sibuk perkuliahan.",
    pelapor: "Anonim",
    nim: "-",
    status: "Diproses",
    tanggapan: "Tim IT & Sarpras sedang melakukan pengecekan access point di lantai 2.",
    foto: "",
    rating: 0,
    komentarRating: "",
    tanggal: "18 Des 2026, 09:15",
    waktuDiproses: "18 Des 2026, 13:40",
    waktuSelesai: ""
  },
  {
    id: "FAS-1002",
    judul: "Proyektor Ruang B.204 Redup",
    kategori: "Proyektor & Audio",
    lokasi: "Gedung B Lt. 2",
    deskripsi: "Tampilan proyektor sangat redup sehingga tulisan materi sulit dibaca dari bangku belakang.",
    pelapor: "Rina Wijaya",
    nim: "141251088",
    status: "Selesai",
    tanggapan: "Lampu proyektor sudah diganti dengan unit baru oleh bagian Sarpras.",
    foto: "",
    rating: 0,
    komentarRating: "",
    tanggal: "17 Des 2026, 10:00",
    waktuDiproses: "17 Des 2026, 14:20",
    waktuSelesai: "18 Des 2026, 11:05"
  },
  {
    id: "FAS-1003",
    judul: "AC Ruang Lab 1 Tidak Dingin",
    kategori: "Ruang Kelas & AC",
    lokasi: "Gedung Lab Lt. 1",
    deskripsi: "AC menyala tetapi udara yang keluar tidak dingin sejak pagi.",
    pelapor: "Budi Santoso",
    nim: "141251041",
    status: "Menunggu",
    tanggapan: "",
    foto: "",
    rating: 0,
    komentarRating: "",
    tanggal: "19 Des 2026, 08:30",
    waktuDiproses: "",
    waktuSelesai: ""
  }
];

let laporanList = JSON.parse(localStorage.getItem(STORAGE_KEY)) || dataAwal;
let currentAdmin = null;
let fotoBase64 = "";
let editingId = null;
const selectedStars = {};

// Elemen DOM
const formCard = document.getElementById("formCard");
const formHeading = document.getElementById("formHeading");
const formSubtitle = document.getElementById("formSubtitle");
const form = document.getElementById("formPengaduan");
const btnSubmitForm = document.getElementById("btnSubmitForm");
const btnBatalEdit = document.getElementById("btnBatalEdit");
const isAnonimEl = document.getElementById("isAnonim");
const identitasFields = document.getElementById("identitasFields");
const fotoInput = document.getElementById("foto");
const previewContainer = document.getElementById("previewContainer");
const previewImg = document.getElementById("previewImg");
const btnHapusFoto = document.getElementById("btnHapusFoto");
const btnToggleAdmin = document.getElementById("btnToggleAdmin");
const adminLabel = document.getElementById("adminLabel");
const searchInput = document.getElementById("searchInput");
const filterKategori = document.getElementById("filterKategori");
const filterStatus = document.getElementById("filterStatus");
const daftarEl = document.getElementById("daftarPengaduan");
const toastEl = document.getElementById("toast");

// Modal Login DOM
const loginModal = document.getElementById("loginModal");
const formLoginAdmin = document.getElementById("formLoginAdmin");
const adminUsernameInput = document.getElementById("adminUsername");
const adminPasswordInput = document.getElementById("adminPassword");
const loginError = document.getElementById("loginError");
const btnCloseModal = document.getElementById("btnCloseModal");
const btnBatalLogin = document.getElementById("btnBatalLogin");

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(laporanList));
}

function getWaktuSekarang() {
  const now = new Date();
  const tgl = now.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  const jam = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  return `${tgl}, ${jam}`;
}

function tampilkanToast(pesan) {
  toastEl.textContent = pesan;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2500);
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

// Reset Form & Keluar dari Mode Edit
function resetFormMode() {
  editingId = null;
  form.reset();
  identitasFields.classList.remove("hidden");
  fotoBase64 = "";
  previewContainer.classList.add("hidden");
  formCard.classList.remove("editing-mode");
  formHeading.textContent = "Lapor Kerusakan Fasilitas";
  formSubtitle.textContent = "Laporkan fasilitas kampus yang rusak, bermasalah, atau butuh perbaikan.";
  btnSubmitForm.textContent = "Kirim Laporan Fasilitas";
  btnBatalEdit.classList.add("hidden");
}

btnBatalEdit.addEventListener("click", () => {
  resetFormMode();
  tampilkanToast("Edit laporan dibatalkan.");
});

// Toggle Anonim
isAnonimEl.addEventListener("change", () => {
  identitasFields.classList.toggle("hidden", isAnonimEl.checked);
});

// Login / Logout Admin
function bukaModalLogin() {
  loginError.classList.add("hidden");
  adminUsernameInput.value = "";
  adminPasswordInput.value = "";
  loginModal.classList.remove("hidden");
  setTimeout(() => adminUsernameInput.focus(), 50);
}

function tutupModalLogin() {
  loginModal.classList.add("hidden");
}

btnToggleAdmin.addEventListener("click", () => {
  if (currentAdmin) {
    currentAdmin = null;
    adminLabel.textContent = "";
    adminLabel.classList.add("hidden");
    btnToggleAdmin.textContent = "Login Admin";
    btnToggleAdmin.classList.remove("active");
    renderLaporan();
    tampilkanToast("Anda telah logout dari Mode Admin.");
  } else {
    bukaModalLogin();
  }
});

btnCloseModal.addEventListener("click", tutupModalLogin);
btnBatalLogin.addEventListener("click", tutupModalLogin);
loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) tutupModalLogin();
});

formLoginAdmin.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = adminUsernameInput.value.trim();
  const pass = adminPasswordInput.value;
  const cocok = ADMIN_ACCOUNTS.find(a => a.username === user && a.password === pass);

  if (cocok) {
    currentAdmin = cocok;
    adminLabel.textContent = `Halo, ${cocok.nama}`;
    adminLabel.classList.remove("hidden");
    btnToggleAdmin.textContent = "Logout";
    btnToggleAdmin.classList.add("active");
    tutupModalLogin();
    renderLaporan();
    tampilkanToast(`Berhasil login sebagai ${cocok.nama}!`);
  } else {
    loginError.classList.remove("hidden");
  }
});

// Upload & Preview Foto
fotoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1MB agar penyimpanan browser tidak penuh.");
    fotoInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    fotoBase64 = reader.result;
    previewImg.src = fotoBase64;
    previewContainer.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

btnHapusFoto.addEventListener("click", () => {
  fotoBase64 = "";
  fotoInput.value = "";
  previewContainer.classList.add("hidden");
});

// Submit Form (Tambah Baru / Simpan Edit)
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const anonim = isAnonimEl.checked;
  const nama = anonim ? "Anonim" : (document.getElementById("nama").value.trim() || "Mahasiswa");
  const nim = anonim ? "-" : (document.getElementById("nim").value.trim() || "-");
  const judul = document.getElementById("judul").value.trim();
  const kategori = document.getElementById("kategori").value;
  const lokasi = document.getElementById("lokasi").value.trim();
  const deskripsi = document.getElementById("deskripsi").value.trim();

  if (editingId) {
    const item = laporanList.find(l => l.id === editingId);
    if (!item || item.status !== "Menunggu") {
      alert("Laporan sudah diproses dan tidak dapat diedit.");
      resetFormMode();
      return;
    }
    item.pelapor = nama;
    item.nim = nim;
    item.judul = judul;
    item.kategori = kategori;
    item.lokasi = lokasi;
    item.deskripsi = deskripsi;
    item.foto = fotoBase64;
    simpanData();
    const updatedId = item.id;
    resetFormMode();
    renderLaporan();
    tampilkanToast(`Perubahan laporan ${updatedId} berhasil disimpan!`);
    return;
  }

  const baru = {
    id: `FAS-${Math.floor(1000 + Math.random() * 9000)}`,
    judul,
    kategori,
    lokasi,
    deskripsi,
    pelapor: nama,
    nim,
    status: "Menunggu",
    tanggapan: "",
    foto: fotoBase64,
    rating: 0,
    komentarRating: "",
    tanggal: getWaktuSekarang(),
    waktuDiproses: "",
    waktuSelesai: ""
  };

  laporanList.unshift(baru);
  simpanData();
  resetFormMode();
  renderLaporan();
  tampilkanToast(`Laporan fasilitas ${baru.id} berhasil dikirim!`);
});

// Edit Laporan oleh Mahasiswa (khusus status Menunggu)
window.mulaiEditMahasiswa = function (id) {
  const item = laporanList.find(l => l.id === id);
  if (!item || item.status !== "Menunggu") return;

  editingId = item.id;
  const isAnon = item.pelapor === "Anonim";
  isAnonimEl.checked = isAnon;
  identitasFields.classList.toggle("hidden", isAnon);
  document.getElementById("nama").value = isAnon ? "" : (item.pelapor === "Mahasiswa" ? "" : item.pelapor);
  document.getElementById("nim").value = isAnon ? "" : (item.nim === "-" ? "" : item.nim);
  document.getElementById("judul").value = item.judul;
  document.getElementById("kategori").value = item.kategori;
  document.getElementById("lokasi").value = item.lokasi;
  document.getElementById("deskripsi").value = item.deskripsi;

  fotoBase64 = item.foto || "";
  if (fotoBase64) {
    previewImg.src = fotoBase64;
    previewContainer.classList.remove("hidden");
  } else {
    previewContainer.classList.add("hidden");
  }

  formCard.classList.add("editing-mode");
  formHeading.textContent = `Edit Laporan (${item.id})`;
  formSubtitle.textContent = "Perbarui detail laporan fasilitas Anda sebelum diproses admin.";
  btnSubmitForm.textContent = "Simpan Perubahan";
  btnBatalEdit.classList.remove("hidden");
  formCard.scrollIntoView({ behavior: "smooth", block: "start" });
};

// Batalkan / Hapus Laporan oleh Mahasiswa (khusus status Menunggu)
window.batalkanLaporanMahasiswa = function (id) {
  const item = laporanList.find(l => l.id === id);
  if (!item || item.status !== "Menunggu") return;
  if (!confirm(`Batalkan dan hapus laporan ${id}?`)) return;
  if (editingId === id) resetFormMode();
  laporanList = laporanList.filter(l => l.id !== id);
  simpanData();
  renderLaporan();
  tampilkanToast(`Laporan ${id} berhasil dibatalkan.`);
};

// Update Statistik
function updateStats() {
  document.getElementById("statTotal").textContent = laporanList.length;
  document.getElementById("statMenunggu").textContent = laporanList.filter(l => l.status === "Menunggu").length;
  document.getElementById("statDiproses").textContent = laporanList.filter(l => l.status === "Diproses").length;
  document.getElementById("statSelesai").textContent = laporanList.filter(l => l.status === "Selesai").length;
}

// Render Bagian Rating
function renderRatingSection(l) {
  if (l.status !== "Selesai") return "";

  if (l.rating && l.rating > 0) {
    const bintangPenuh = "★".repeat(l.rating) + "☆".repeat(5 - l.rating);
    return `
      <div class="rating-box">
        <div class="rating-title">Penilaian Kepuasan Perbaikan</div>
        <div class="star-display">${bintangPenuh} (${l.rating}/5)</div>
        ${l.komentarRating ? `<p>${escapeHTML(l.komentarRating)}</p>` : ""}
      </div>
    `;
  }

  const pilihan = selectedStars[l.id] || 0;
  const tombolBintang = [1, 2, 3, 4, 5].map(n => `
    <button type="button" class="star-btn ${n <= pilihan ? "active" : ""}" onclick="pilihBintang('${l.id}', ${n})" aria-label="Beri ${n} bintang">★</button>
  `).join("");

  return `
    <div class="rating-box">
      <div class="rating-title">Beri Penilaian Hasil Perbaikan</div>
      <div class="star-picker">${tombolBintang}</div>
      <div class="rating-form-row">
        <input type="text" id="komentar-rating-${l.id}" placeholder="Tulis komentar kepuasan (opsional)..." />
        <button type="button" class="btn btn-primary" onclick="kirimRating('${l.id}')">Kirim Rating</button>
      </div>
    </div>
  `;
}

// Render Daftar Laporan
function renderLaporan() {
  updateStats();
  const keyword = searchInput.value.toLowerCase();
  const kat = filterKategori.value;
  const stat = filterStatus.value;

  const filtered = laporanList.filter((l) => {
    const cocokCari =
      l.judul.toLowerCase().includes(keyword) ||
      l.id.toLowerCase().includes(keyword) ||
      l.lokasi.toLowerCase().includes(keyword) ||
      l.deskripsi.toLowerCase().includes(keyword);
    const cocokKat = kat === "Semua" || l.kategori === kat;
    const cocokStat = stat === "Semua" || l.status === stat;
    return cocokCari && cocokKat && cocokStat;
  });

  if (filtered.length === 0) {
    daftarEl.innerHTML = `<div class="empty-state">Belum ada laporan fasilitas yang sesuai filter.</div>`;
    return;
  }

  daftarEl.innerHTML = filtered.map((l) => {
    const badgeClass =
      l.status === "Menunggu" ? "badge-menunggu" :
      l.status === "Diproses" ? "badge-diproses" : "badge-selesai";

    return `
      <article class="laporan-card">
        <div class="laporan-header">
          <div class="laporan-title">${escapeHTML(l.judul)}</div>
          <span class="badge ${badgeClass}">${l.status}</span>
        </div>
        <div class="meta">
          <strong>${l.id}</strong> • ${escapeHTML(l.kategori)} • ${escapeHTML(l.lokasi)} •
          Oleh: ${escapeHTML(l.pelapor)} ${l.nim !== "-" ? `(${escapeHTML(l.nim)})` : ""}
        </div>
        <p>${escapeHTML(l.deskripsi)}</p>
        ${l.foto ? `<img class="laporan-img" src="${l.foto}" alt="Bukti fasilitas" />` : ""}
        <div class="timeline-box">
          <span><strong>Dibuat:</strong> ${l.tanggal}</span>
          ${l.waktuDiproses ? `<span><strong>Diproses:</strong> ${l.waktuDiproses}</span>` : ""}
          ${l.waktuSelesai ? `<span><strong>Selesai:</strong> ${l.waktuSelesai}</span>` : ""}
        </div>
        ${l.tanggapan ? `
          <div class="tanggapan-box">
            <strong>Tanggapan Tim Sarpras:</strong><br/>${escapeHTML(l.tanggapan)}
          </div>
        ` : ""}
        ${renderRatingSection(l)}
        ${!currentAdmin && l.status === "Menunggu" ? `
          <div class="student-actions">
            <button type="button" class="btn btn-sm btn-warning-outline" onclick="mulaiEditMahasiswa('${l.id}')">Edit Laporan</button>
            <button type="button" class="btn btn-sm btn-outline" onclick="batalkanLaporanMahasiswa('${l.id}')">Batalkan</button>
          </div>
        ` : ""}
        ${currentAdmin ? `
          <div class="admin-controls">
            <select id="status-${l.id}">
              <option value="Menunggu" ${l.status === "Menunggu" ? "selected" : ""}>Menunggu</option>
              <option value="Diproses" ${l.status === "Diproses" ? "selected" : ""}>Diproses</option>
              <option value="Selesai" ${l.status === "Selesai" ? "selected" : ""}>Selesai</option>
            </select>
            <input type="text" id="resp-${l.id}" placeholder="Tulis progres / tanggapan perbaikan..." value="${escapeHTML(l.tanggapan)}" />
            <button class="btn btn-primary" onclick="updateLaporan('${l.id}')">Simpan</button>
            <button class="btn btn-outline" onclick="hapusLaporan('${l.id}')">Hapus</button>
          </div>
        ` : ""}
      </article>
    `;
  }).join("");
}

window.pilihBintang = function (id, jumlah) {
  selectedStars[id] = jumlah;
  renderLaporan();
};

window.kirimRating = function (id) {
  const nilai = selectedStars[id] || 0;
  if (nilai === 0) {
    alert("Silakan pilih jumlah bintang (1–5) terlebih dahulu.");
    return;
  }
  const item = laporanList.find(l => l.id === id);
  if (!item) return;
  const inputKomentar = document.getElementById(`komentar-rating-${id}`);
  item.rating = nilai;
  item.komentarRating = inputKomentar ? inputKomentar.value.trim() : "";
  simpanData();
  renderLaporan();
  tampilkanToast(`Terima kasih! Rating ${nilai}/5 untuk ${id} tersimpan.`);
};

window.updateLaporan = function (id) {
  const item = laporanList.find(l => l.id === id);
  if (!item) return;
  const statusBaru = document.getElementById(`status-${id}`).value;
  if (statusBaru === "Diproses" && !item.waktuDiproses) {
    item.waktuDiproses = getWaktuSekarang();
  }
  if (statusBaru === "Selesai" && !item.waktuSelesai) {
    item.waktuSelesai = getWaktuSekarang();
  }
  item.status = statusBaru;
  item.tanggapan = document.getElementById(`resp-${id}`).value.trim();
  if (editingId === id && statusBaru !== "Menunggu") resetFormMode();
  simpanData();
  renderLaporan();
  tampilkanToast(`Laporan ${id} diperbarui oleh ${currentAdmin.nama}.`);
};

window.hapusLaporan = function (id) {
  if (!confirm(`Hapus laporan ${id}?`)) return;
  if (editingId === id) resetFormMode();
  laporanList = laporanList.filter(l => l.id !== id);
  simpanData();
  renderLaporan();
  tampilkanToast(`Laporan ${id} dihapus.`);
};

searchInput.addEventListener("input", renderLaporan);
filterKategori.addEventListener("change", renderLaporan);
filterStatus.addEventListener("change", renderLaporan);

renderLaporan();
