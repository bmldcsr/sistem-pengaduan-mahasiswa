const STORAGE_KEY = "spm_mahasiswa_data_v1";
const ADMIN_PASSWORD_DEMO = "admin123";

const dataAwal = [
  {
    id: "LP-1001",
    judul: "Koneksi WiFi di Perpustakaan Sering Putus",
    kategori: "IT & Jaringan WiFi",
    lokasi: "Perpustakaan Lt. 2",
    deskripsi: "Sejak dua hari lalu jaringan WiFi kampus sering terputus saat jam sibuk perkuliahan.",
    pelapor: "Anonim",
    nim: "-",
    status: "Diproses",
    tanggapan: "Tim IT sedang melakukan pengecekan access point di lantai 2.",
    foto: "",
    rating: 0,
    komentarRating: "",
    tanggal: "18 Des 2026"
  },
  {
    id: "LP-1002",
    judul: "Proyektor Ruang B.204 Redup",
    kategori: "Fasilitas Kampus",
    lokasi: "Gedung B Lt. 2",
    deskripsi: "Tampilan proyektor sangat redup sehingga tulisan materi sulit dibaca dari bangku belakang.",
    pelapor: "Rina Wijaya",
    nim: "141251088",
    status: "Selesai",
    tanggapan: "Lampu proyektor sudah diganti dengan unit baru oleh bagian Sarpras.",
    foto: "",
    rating: 0,
    komentarRating: "",
    tanggal: "17 Des 2026"
  }
];

let laporanList = JSON.parse(localStorage.getItem(STORAGE_KEY)) || dataAwal;
let isAdmin = false;
let fotoBase64 = "";
const selectedStars = {};

// Elemen DOM
const form = document.getElementById("formPengaduan");
const isAnonimEl = document.getElementById("isAnonim");
const identitasFields = document.getElementById("identitasFields");
const fotoInput = document.getElementById("foto");
const previewContainer = document.getElementById("previewContainer");
const previewImg = document.getElementById("previewImg");
const btnHapusFoto = document.getElementById("btnHapusFoto");
const btnToggleAdmin = document.getElementById("btnToggleAdmin");
const searchInput = document.getElementById("searchInput");
const filterKategori = document.getElementById("filterKategori");
const filterStatus = document.getElementById("filterStatus");
const daftarEl = document.getElementById("daftarPengaduan");
const toastEl = document.getElementById("toast");

// Modal Login DOM
const loginModal = document.getElementById("loginModal");
const formLoginAdmin = document.getElementById("formLoginAdmin");
const adminPasswordInput = document.getElementById("adminPassword");
const loginError = document.getElementById("loginError");
const btnCloseModal = document.getElementById("btnCloseModal");
const btnBatalLogin = document.getElementById("btnBatalLogin");

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(laporanList));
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

// Toggle Anonim
isAnonimEl.addEventListener("change", () => {
  identitasFields.classList.toggle("hidden", isAnonimEl.checked);
});

// Login / Logout Admin
function bukaModalLogin() {
  loginError.classList.add("hidden");
  adminPasswordInput.value = "";
  loginModal.classList.remove("hidden");
  setTimeout(() => adminPasswordInput.focus(), 50);
}

function tutupModalLogin() {
  loginModal.classList.add("hidden");
}

btnToggleAdmin.addEventListener("click", () => {
  if (isAdmin) {
    isAdmin = false;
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
  if (adminPasswordInput.value === ADMIN_PASSWORD_DEMO) {
    isAdmin = true;
    btnToggleAdmin.textContent = "Logout Admin";
    btnToggleAdmin.classList.add("active");
    tutupModalLogin();
    renderLaporan();
    tampilkanToast("Berhasil login sebagai Admin!");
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

// Submit Form Pengaduan
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const anonim = isAnonimEl.checked;
  const nama = anonim ? "Anonim" : (document.getElementById("nama").value.trim() || "Mahasiswa");
  const nim = anonim ? "-" : (document.getElementById("nim").value.trim() || "-");

  const baru = {
    id: `LP-${Math.floor(1000 + Math.random() * 9000)}`,
    judul: document.getElementById("judul").value.trim(),
    kategori: document.getElementById("kategori").value,
    lokasi: document.getElementById("lokasi").value.trim() || "Area Kampus",
    deskripsi: document.getElementById("deskripsi").value.trim(),
    pelapor: nama,
    nim,
    status: "Menunggu",
    tanggapan: "",
    foto: fotoBase64,
    rating: 0,
    komentarRating: "",
    tanggal: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
  };

  laporanList.unshift(baru);
  simpanData();
  form.reset();
  identitasFields.classList.remove("hidden");
  fotoBase64 = "";
  previewContainer.classList.add("hidden");
  renderLaporan();
  tampilkanToast(`Laporan ${baru.id} berhasil dikirim!`);
});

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
        <div class="rating-title">Penilaian Kepuasan Mahasiswa</div>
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
      <div class="rating-title">Beri Penilaian Penanganan</div>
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
      l.deskripsi.toLowerCase().includes(keyword);
    const cocokKat = kat === "Semua" || l.kategori === kat;
    const cocokStat = stat === "Semua" || l.status === stat;
    return cocokCari && cocokKat && cocokStat;
  });

  if (filtered.length === 0) {
    daftarEl.innerHTML = `<div class="empty-state">Belum ada pengaduan yang sesuai filter.</div>`;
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
          Oleh: ${escapeHTML(l.pelapor)} ${l.nim !== "-" ? `(${escapeHTML(l.nim)})` : ""} • ${l.tanggal}
        </div>
        <p>${escapeHTML(l.deskripsi)}</p>
        ${l.foto ? `<img class="laporan-img" src="${l.foto}" alt="Bukti laporan" />` : ""}
        ${l.tanggapan ? `
          <div class="tanggapan-box">
            <strong>Tanggapan Admin:</strong><br/>${escapeHTML(l.tanggapan)}
          </div>
        ` : ""}
        ${renderRatingSection(l)}
        ${isAdmin ? `
          <div class="admin-controls">
            <select id="status-${l.id}">
              <option value="Menunggu" ${l.status === "Menunggu" ? "selected" : ""}>Menunggu</option>
              <option value="Diproses" ${l.status === "Diproses" ? "selected" : ""}>Diproses</option>
              <option value="Selesai" ${l.status === "Selesai" ? "selected" : ""}>Selesai</option>
            </select>
            <input type="text" id="resp-${l.id}" placeholder="Tulis tanggapan..." value="${escapeHTML(l.tanggapan)}" />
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
  item.status = document.getElementById(`status-${id}`).value;
  item.tanggapan = document.getElementById(`resp-${id}`).value.trim();
  simpanData();
  renderLaporan();
  tampilkanToast(`Laporan ${id} diperbarui.`);
};

window.hapusLaporan = function (id) {
  if (!confirm(`Hapus laporan ${id}?`)) return;
  laporanList = laporanList.filter(l => l.id !== id);
  simpanData();
  renderLaporan();
  tampilkanToast(`Laporan ${id} dihapus.`);
};

searchInput.addEventListener("input", renderLaporan);
filterKategori.addEventListener("change", renderLaporan);
filterStatus.addEventListener("change", renderLaporan);

renderLaporan();
