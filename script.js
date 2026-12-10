// =====================================================================
// BAGIAN 1: DEFINISI NFA
// =====================================================================

const STATES = {
  q0: "Start",
  q1: "Hutan",
  q2: "Gunung",
  q3: "Sungai",
  q4: "Gua",
  q5: "Harta Karun",
};

const ALFABET = {
  a: "Memulai perjalanan",
  b: "Menuju Sungai",
  c: "Menuju Gua",
  d: "Menuju Harta Karun",
};

const STATE_AWAL = "q0";
const FINAL_STATE = new Set(["q5"]);

// Fungsi transisi: "state,simbol" -> array state tujuan
const TRANSISI = {
  "q0,a": ["q1", "q2"],
  "q1,b": ["q3"],
  "q2,c": ["q4"],
  "q3,d": ["q5"],
  "q4,d": ["q5"],
};

// =====================================================================
// BAGIAN 2: LOGIKA NFA
// =====================================================================

// Mengembalikan himpunan state tujuan. Jika tidak ada transisi -> Set kosong.
function delta(state, simbol) {
  return new Set(TRANSISI[`${state},${simbol}`] || []);
}

// Memproses SATU simbol untuk SEMUA state aktif sekaligus (union)
function langkah(stateAktif, simbol) {
  const stateBaru = new Set();
  for (const state of stateAktif) {
    for (const tujuan of delta(state, simbol)) {
      stateBaru.add(tujuan);
    }
  }
  return stateBaru;
}

// Input diterima jika q5 termasuk dalam state aktif
function diterima(stateAktif) {
  for (const f of FINAL_STATE) {
    if (stateAktif.has(f)) return true;
  }
  return false;
}

// Mengubah Set menjadi teks rapi, contoh: {q1, q2} atau ∅
function formatHimpunan(himpunan) {
  if (himpunan.size === 0) return "∅";
  return "{" + [...himpunan].sort().join(", ") + "}";
}

// =====================================================================
// BAGIAN 3: GAMBAR PETA 3D
// =====================================================================

// Posisi tengah setiap lokasi pada peta (x, y)
const POSISI = {
  q0: [95, 215],
  q1: [300, 105],
  q2: [300, 320],
  q3: [505, 105],
  q4: [505, 320],
  q5: [705, 215],
};

// Gambar 3D setiap lokasi (+ emoji cadangan jika gambar tidak ditemukan)
const GAMBAR = {
  q0: ["assets/q0_start.png", "⛺"],
  q1: ["assets/q1_hutan.png", "🌲"],
  q2: ["assets/q2_gunung.png", "⛰️"],
  q3: ["assets/q3_sungai.png", "🌊"],
  q4: ["assets/q4_gua.png", "🕳️"],
  q5: ["assets/q5_harta.png", "💰"],
};
const GAMBAR_PENJELAJAH = ["assets/penjelajah.png", "🧑"];

const UKURAN_PULAU = 120;
const UKURAN_PENJELAJAH = 62;

const svgNS = "http://www.w3.org/2000/svg";
const lapisanJalan = document.getElementById("lapisan-jalan");
const lapisanLokasi = document.getElementById("lapisan-lokasi");
const lapisanPenjelajah = document.getElementById("lapisan-penjelajah");

const elemenLokasi = {}; // "q1" -> <g> lokasi
const jalurJalan = {};   // "q0-q1" -> <path> jalan (untuk lintasan penjelajah)
const sorotJalan = {};   // "q0-q1" -> <path> sorotan oranye

function buatElemenSVG(tag, atribut = {}) {
  const el = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(atribut)) el.setAttribute(k, v);
  return el;
}

// Membuat gambar; jika file tidak ada, otomatis diganti emoji
function buatGambar([file, emoji], x, y, ukuran) {
  const grup = buatElemenSVG("g");
  const img = buatElemenSVG("image", {
    href: file,
    x, y,
    width: ukuran,
    height: ukuran,
    class: "gambar-3d",
  });
  img.addEventListener("error", () => {
    img.remove();
    const teks = buatElemenSVG("text", {
      x: x + ukuran / 2,
      y: y + ukuran * 0.62,
      "font-size": ukuran * 0.55,
      "text-anchor": "middle",
    });
    teks.textContent = emoji;
    grup.appendChild(teks);
  });
  grup.appendChild(img);
  return grup;
}

// Jalan berbentuk kurva lembut dari pusat lokasi asal ke pusat lokasi tujuan
function bentukJalan(asal, tujuan) {
  const [x1, y1] = POSISI[asal];
  const [x2, y2] = POSISI[tujuan];
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const panjang = Math.hypot(x2 - x1, y2 - y1);
  const belok = 28; // seberapa melengkung jalannya
  const cx = mx + (-(y2 - y1) / panjang) * belok;
  const cy = my + ((x2 - x1) / panjang) * belok;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

function gambarJalan() {
  for (const [kunci, tujuanList] of Object.entries(TRANSISI)) {
    const [asal, simbol] = kunci.split(",");

    for (const tujuan of tujuanList) {
      const d = bentukJalan(asal, tujuan);
      lapisanJalan.appendChild(buatElemenSVG("path", { d, class: "jalan-tepi" }));
      const isi = buatElemenSVG("path", { d, class: "jalan-isi" });
      lapisanJalan.appendChild(isi);
      lapisanJalan.appendChild(buatElemenSVG("path", { d, class: "jalan-tengah" }));
      const sorot = buatElemenSVG("path", { d, class: "jalan-sorot" });
      lapisanJalan.appendChild(sorot);

      jalurJalan[`${asal}-${tujuan}`] = isi;
      sorotJalan[`${asal}-${tujuan}`] = sorot;

      // Segitiga penunjuk arah transisi
      const L = isi.getTotalLength();
      const p1 = isi.getPointAtLength(L * 0.7);
      const p2 = isi.getPointAtLength(L * 0.72);
      const sudut = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      lapisanJalan.appendChild(
        buatElemenSVG("polygon", {
          points: "-7,-6 7,0 -7,6",
          class: "arah-jalan",
          transform: `translate(${p2.x} ${p2.y}) rotate(${sudut})`,
        })
      );

      // Lencana simbol input di tengah jalan
      const tengah = isi.getPointAtLength(L * 0.45);
      const lencana = buatElemenSVG("g", {
        class: "lencana-simbol",
        transform: `translate(${tengah.x} ${tengah.y})`,
      });
      lencana.appendChild(buatElemenSVG("circle", { r: 12 }));
      const huruf = buatElemenSVG("text");
      huruf.textContent = simbol;
      lencana.appendChild(huruf);
      lapisanJalan.appendChild(lencana);
    }
  }
}

function gambarLokasi() {
  for (const [state, [x, y]] of Object.entries(POSISI)) {
    const grup = buatElemenSVG("g", { class: "lokasi", "data-state": state });

    // Cahaya di bawah pulau
    grup.appendChild(buatElemenSVG("ellipse", { cx: x, cy: y + 30, rx: 62, ry: 22, class: "cahaya" }));

    // Gambar pulau 3D
    const pulau = buatGambar(GAMBAR[state], x - UKURAN_PULAU / 2, y - UKURAN_PULAU / 2 - 8, UKURAN_PULAU);
    pulau.classList.add("pulau");
    grup.appendChild(pulau);

    // Kilauan khusus final state
    if (FINAL_STATE.has(state)) {
      [[-45, -40], [48, -30], [0, -62]].forEach(([dx, dy]) => {
        const k = buatElemenSVG("text", { x: x + dx, y: y + dy, class: "kilau" });
        k.textContent = "✨";
        grup.appendChild(k);
      });
    }

    // Lencana nama: "q1 · Hutan" (final state ditandai ◎)
    const teksLencana = `${state} · ${STATES[state]}${FINAL_STATE.has(state) ? " ◎" : ""}`;
    const lebar = teksLencana.length * 7.5 + 18;
    const lencana = buatElemenSVG("g", { class: "lencana" });
    lencana.appendChild(
      buatElemenSVG("rect", { x: x - lebar / 2, y: y + 52, width: lebar, height: 24, rx: 12 })
    );
    const teks = buatElemenSVG("text", { x, y: y + 64 });
    teks.textContent = teksLencana;
    lencana.appendChild(teks);
    grup.appendChild(lencana);

    lapisanLokasi.appendChild(grup);
    elemenLokasi[state] = grup;
  }

  // Panah penanda state awal
  const [xa, ya] = POSISI[STATE_AWAL];
  lapisanLokasi.appendChild(
    buatElemenSVG("polygon", {
      points: `${xa - 78},${ya - 8} ${xa - 62},${ya} ${xa - 78},${ya + 8}`,
      fill: "#333",
    })
  );
  lapisanLokasi.appendChild(
    buatElemenSVG("line", {
      x1: xa - 92, y1: ya, x2: xa - 66, y2: ya,
      stroke: "#333", "stroke-width": 3,
    })
  );
}

// =====================================================================
// BAGIAN 4: PENJELAJAH & ANIMASI PERPINDAHAN JALUR
// =====================================================================

const DURASI_JALAN = 1300; // lama penjelajah berjalan (milidetik)
let penjelajahDiam = {};   // "q1" -> penjelajah yang sedang berdiri di lokasi itu
let sedangAnimasi = false;

function tunggu(ms) {
  return new Promise((selesai) => setTimeout(selesai, ms));
}

function ulangiAnimasi(el, kelas) {
  el.classList.remove(kelas);
  void el.getBoundingClientRect(); // paksa browser me-reset animasi
  el.classList.add(kelas);
}

// Membuat satu penjelajah; titik (x, y) adalah posisi kakinya
function buatPenjelajah(x, y) {
  const luar = buatElemenSVG("g", { class: "penjelajah" });
  const badan = buatGambar(
    GAMBAR_PENJELAJAH,
    -UKURAN_PENJELAJAH / 2,
    -UKURAN_PENJELAJAH,
    UKURAN_PENJELAJAH
  );
  badan.classList.add("badan");
  luar.appendChild(badan);
  pindahkan(luar, x, y);
  lapisanPenjelajah.appendChild(luar);
  return luar;
}

function pindahkan(penjelajah, x, y) {
  penjelajah.setAttribute("transform", `translate(${x} ${y})`);
}

// Posisi kaki penjelajah saat berdiri di atas pulau
function titikBerdiri(state) {
  const [x, y] = POSISI[state];
  return [x, y + 14];
}

// Menempatkan penjelajah diam di setiap state aktif
function tempatkanPenjelajah(stateSet, denganLompatan) {
  for (const state of stateSet) {
    const [x, y] = titikBerdiri(state);
    const p = buatPenjelajah(x, y);
    p.classList.add("diam");
    if (denganLompatan) {
      p.classList.add("tiba");
      setTimeout(() => p.classList.remove("tiba"), 450);
    }
    penjelajahDiam[state] = p;
  }
}

function hapusSemuaPenjelajah() {
  lapisanPenjelajah.innerHTML = "";
  penjelajahDiam = {};
}

// Penjelajah berjalan menyusuri jalan dari asal ke tujuan
function jalankanPenjelajah(asal, tujuan) {
  return new Promise((selesai) => {
    const jalan = jalurJalan[`${asal}-${tujuan}`];
    const L = jalan.getTotalLength();
    const p = buatPenjelajah(...titikBerdiri(asal));
    const waktuMulai = performance.now();

    function langkahAnimasi(sekarang) {
      const t = Math.min((sekarang - waktuMulai) / DURASI_JALAN, 1);
      const halus = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease-in-out
      const titik = jalan.getPointAtLength(L * halus);
      const ayunan = Math.abs(Math.sin(t * Math.PI * 8)) * -5; // efek melangkah
      pindahkan(p, titik.x, titik.y + 14 + ayunan);

      if (t < 1) {
        requestAnimationFrame(langkahAnimasi);
      } else {
        p.remove();
        selesai();
      }
    }
    requestAnimationFrame(langkahAnimasi);
  });
}

// Penjelajah di state tanpa transisi: tersandung lalu menghilang
function gugurkanPenjelajah(state) {
  const p = penjelajahDiam[state];
  if (p) {
    p.classList.remove("diam");
    p.classList.add("gugur");
  }
  const [x, y] = POSISI[state];
  const silang = buatElemenSVG("text", { x, y: y - 40, class: "teks-gugur" });
  silang.textContent = "✖";
  lapisanPenjelajah.appendChild(silang);
  ulangiAnimasi(elemenLokasi[state], "mati");
}

function aturTombol(bisaDiklik) {
  document.querySelectorAll("button").forEach((b) => (b.disabled = !bisaDiklik));
}

// =====================================================================
// BAGIAN 5: INTERAKSI TAMPILAN
// =====================================================================

let stateAktif = new Set([STATE_AWAL]);
let inputString = "";

function tampilkanPesan(teks, tipe = "") {
  const el = document.getElementById("pesan-keterangan");
  el.textContent = teks;
  el.className = tipe ? `pesan ${tipe}` : "pesan";
  ulangiAnimasi(el, "muncul-halus");
}

function tambahRiwayat(teks) {
  const riwayat = document.getElementById("riwayat");
  const baris = document.createElement("div");
  baris.className = "baris";
  baris.textContent = teks;
  riwayat.appendChild(baris);
  riwayat.scrollTop = riwayat.scrollHeight;
}

async function inputSimbol(simbol) {
  if (sedangAnimasi) return;
  sedangAnimasi = true;
  aturTombol(false);

  const stateLama = stateAktif;
  const stateBaru = langkah(stateLama, simbol); // logika NFA (Bagian 2)

  // Kelompokkan: jalur yang dilalui & state tanpa transisi (cabang mati)
  const jalur = [];
  const stateMati = [];
  for (const state of stateLama) {
    const tujuanSet = delta(state, simbol);
    if (tujuanSet.size === 0) stateMati.push(state);
    for (const tujuan of tujuanSet) jalur.push([state, tujuan]);
  }

  Object.values(elemenLokasi).forEach((g) => g.classList.remove("masuk", "menang"));

  // 1. Penjelajah di cabang mati tersandung dan menghilang
  stateMati.forEach(gugurkanPenjelajah);

  // 2. Penjelajah yang punya jalur berangkat (semua bersamaan)
  for (const [asal] of jalur) {
    if (penjelajahDiam[asal]) {
      penjelajahDiam[asal].remove();
      delete penjelajahDiam[asal];
    }
  }
  jalur.forEach(([asal, tujuan]) => sorotJalan[`${asal}-${tujuan}`].classList.add("nyala"));

  if (jalur.length > 0) {
    await Promise.all(jalur.map(([asal, tujuan]) => jalankanPenjelajah(asal, tujuan)));
  } else {
    await tunggu(800);
  }

  jalur.forEach(([asal, tujuan]) => sorotJalan[`${asal}-${tujuan}`].classList.remove("nyala"));
  stateMati.forEach((s) => elemenLokasi[s].classList.remove("mati"));

  // 3. Simpan hasil langkah & tempatkan penjelajah di state aktif yang baru
  stateAktif = stateBaru;
  inputString += simbol;
  hapusSemuaPenjelajah();
  tempatkanPenjelajah(stateAktif, true);

  let catatan = `[${ALFABET[simbol]}]`;

  if (stateAktif.size === 0) {
    catatan = "[Tidak ada transisi]";
    if (stateLama.size === 0) {
      tampilkanPesan(
        "Tidak ada state aktif tersisa (∅). Klik 'Ulangi Simulasi' untuk memulai kembali.",
        "peringatan"
      );
    } else {
      tampilkanPesan(
        `Jalur tidak tersedia: tidak ada transisi dari ${formatHimpunan(stateLama)} dengan input '${simbol}', sehingga state aktif menjadi ∅.`,
        "peringatan"
      );
    }
  } else if (stateAktif.has("q1") && stateAktif.has("q2")) {
    catatan = "[Memulai perjalanan — q1 & q2 aktif bersamaan]";
    tampilkanPesan(
      "Sifat Nondeterministik NFA: setelah input 'a', state q1 (Hutan) dan q2 (Gunung) aktif secara bersamaan.",
      "info"
    );
  } else if (diterima(stateAktif)) {
    tampilkanPesan("Final state q5 (Harta Karun) tercapai. Input DITERIMA.", "sukses");
  } else {
    tampilkanPesan(
      `Perpindahan berhasil ke ${formatHimpunan(stateAktif)}. Pilih simbol berikutnya untuk melanjutkan.`,
      "info"
    );
  }

  tambahRiwayat(
    `Langkah ${inputString.length}: δ(${formatHimpunan(stateLama)}, ${simbol}) = ` +
      `${formatHimpunan(stateAktif)}   ${catatan}`
  );

  perbaruiTampilan(stateLama);

  sedangAnimasi = false;
  aturTombol(true);
}

function resetSimulasi() {
  if (sedangAnimasi) return;
  stateAktif = new Set([STATE_AWAL]);
  inputString = "";
  document.getElementById("riwayat").innerHTML = "";
  tambahRiwayat(`Awal: state aktif = ${formatHimpunan(stateAktif)}`);
  tampilkanPesan("State awal q0 (Start) aktif. Tekan tombol 'a' untuk memulai perjalanan.");
  hapusSemuaPenjelajah();
  tempatkanPenjelajah(stateAktif, true);
  perbaruiTampilan(new Set());
}

function perbaruiTampilan(stateSebelumnya) {
  for (const [state, grup] of Object.entries(elemenLokasi)) {
    const aktif = stateAktif.has(state);
    const baruAktif = aktif && !stateSebelumnya.has(state);

    grup.classList.toggle("aktif", aktif);
    if (!aktif) grup.classList.remove("menang");

    if (baruAktif) ulangiAnimasi(grup, "masuk");
    if (baruAktif && FINAL_STATE.has(state)) grup.classList.add("menang");
  }

  document.getElementById("label-input").textContent =
    `Input       : ${inputString || "(kosong)"}`;
  document.getElementById("label-state").textContent =
    `State Aktif : ${formatHimpunan(stateAktif)}`;

  const labelHasil = document.getElementById("label-hasil");
  if (diterima(stateAktif)) {
    labelHasil.textContent = "Hasil: DITERIMA";
    labelHasil.className = "hasil diterima";
  } else {
    labelHasil.textContent = "Hasil: DITOLAK";
    labelHasil.className = "hasil ditolak";
  }
  ulangiAnimasi(labelHasil, "pop");
}

// Inisialisasi saat halaman dibuka
gambarJalan();
gambarLokasi();
resetSimulasi();
