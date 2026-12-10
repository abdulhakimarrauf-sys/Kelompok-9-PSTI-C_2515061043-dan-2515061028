# Adventure Path: Simulasi Jalur Petualangan Menggunakan NFA

Tugas mata kuliah **Teori Bahasa dan Automata**. Program ini mensimulasikan perpindahan state pada sebuah *Nondeterministic Finite Automaton* (NFA). Tersedia dalam versi GUI desktop (Python Tkinter) dan versi web interaktif (HTML).

## Cara Menjalankan

### 1. Versi Python (Tkinter)
```bash
python main.py
```
Butuh Python 3. Tkinter sudah ikut terpasang bersama Python.

### 2. Versi Web (HTML)
Buka file `index.html` langsung di browser (Chrome, Edge, atau Firefox) dengan klik dua kali. Tidak perlu server tambahan.

## Rancangan NFA

| State | Lokasi      |
|-------|-------------|
| q0    | Start (state awal) |
| q1    | Hutan       |
| q2    | Gunung      |
| q3    | Sungai      |
| q4    | Gua         |
| q5    | Harta Karun (final state) |

| Simbol | Arti               |
|--------|--------------------|
| a      | Memulai perjalanan |
| b      | Menuju Sungai      |
| c      | Menuju Gua         |
| d      | Menuju Harta Karun |

Fungsi transisi:

- δ(q0, a) = {q1, q2}
- δ(q1, b) = {q3}
- δ(q2, c) = {q4}
- δ(q3, d) = {q5}
- δ(q4, d) = {q5}
- Transisi lain menghasilkan ∅ (himpunan kosong)

## Cara Kerja Program

1. Simulasi dimulai dengan state aktif = {q0}.
2. Setiap tombol yang ditekan memberikan satu simbol input (a, b, c, atau d).
3. Simbol itu diproses untuk **semua** state aktif. Hasil semua transisinya digabung (union) menjadi state aktif yang baru.
4. Input **DITERIMA** jika q5 ada di dalam state aktif. Jika tidak, input **DITOLAK**.
5. Tombol **Ulangi Simulasi** mengembalikan program ke kondisi awal.

## Contoh Pengujian

| Input | State Akhir | Hasil    |
|-------|-------------|----------|
| abd   | {q5}        | DITERIMA |
| acd   | {q5}        | DITERIMA |
| abc   | ∅           | DITOLAK  |
| aad   | ∅           | DITOLAK  |
| ab    | {q3}        | DITOLAK  |
| ac    | {q4}        | DITOLAK  |
| abcd  | ∅           | DITOLAK  |

## Struktur File

- `main.py`: definisi NFA, logika NFA, dan tampilan GUI Tkinter
- `index.html`: versi web interaktif dengan peta petualangan, warna state aktif, pesan transisi, dan animasi perpindahan jalur NFA
- `README.md`: dokumentasi project
