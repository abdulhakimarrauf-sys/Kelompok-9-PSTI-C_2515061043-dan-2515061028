"""
Adventure Path: Simulasi Jalur Petualangan Menggunakan NFA
Mata Kuliah: Teori Bahasa dan Automata
"""

import tkinter as tk

# =====================================================================
# BAGIAN 1: DEFINISI NFA
# =====================================================================

# Himpunan state beserta nama lokasinya
STATES = {
    "q0": "Start",
    "q1": "Hutan",
    "q2": "Gunung",
    "q3": "Sungai",
    "q4": "Gua",
    "q5": "Harta Karun",
}

# Alfabet beserta artinya
ALFABET = {
    "a": "Memulai perjalanan",
    "b": "Menuju Sungai",
    "c": "Menuju Gua",
    "d": "Menuju Harta Karun",
}

STATE_AWAL = "q0"
FINAL_STATE = {"q5"}

# Fungsi transisi: (state, simbol) -> himpunan state tujuan
TRANSISI = {
    ("q0", "a"): {"q1", "q2"},
    ("q1", "b"): {"q3"},
    ("q2", "c"): {"q4"},
    ("q3", "d"): {"q5"},
    ("q4", "d"): {"q5"},
}


# =====================================================================
# BAGIAN 2: LOGIKA NFA
# =====================================================================

def delta(state, simbol):
    """Mengembalikan himpunan state tujuan. Jika tidak ada transisi -> set()."""
    return TRANSISI.get((state, simbol), set())


def langkah(state_aktif, simbol):
    """Memproses SATU simbol untuk SEMUA state aktif sekaligus."""
    state_baru = set()
    for state in state_aktif:
        state_baru = state_baru | delta(state, simbol)   # gabungan (union)
    return state_baru


def diterima(state_aktif):
    """String diterima jika ada final state (q5) di dalam state aktif."""
    return len(state_aktif & FINAL_STATE) > 0


def proses_string(teks):
    """Memproses seluruh string dan mengembalikan (state_akhir, hasil)."""
    state_aktif = {STATE_AWAL}
    for simbol in teks:
        state_aktif = langkah(state_aktif, simbol)
    return state_aktif, diterima(state_aktif)


def format_himpunan(himpunan):
    """Mengubah set menjadi teks rapi, contoh: {q1, q2} atau ∅."""
    if not himpunan:
        return "∅"
    return "{" + ", ".join(sorted(himpunan)) + "}"


# =====================================================================
# BAGIAN 3: TAMPILAN GUI (TKINTER)
# =====================================================================

# Posisi setiap lokasi pada peta (x, y)
POSISI = {
    "q0": (70, 130),
    "q1": (210, 60),
    "q2": (210, 200),
    "q3": (350, 60),
    "q4": (350, 200),
    "q5": (490, 130),
}

WARNA_NORMAL = "#ffffff"
WARNA_AKTIF = "#4caf50"
RADIUS = 30


class AdventurePathApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Adventure Path - Simulasi NFA")
        self.root.resizable(False, False)
        self.root.configure(bg="#f5f5f5")

        # Data simulasi
        self.state_aktif = {STATE_AWAL}
        self.input_string = ""

        self.buat_tampilan()
        self.reset()

    # ---------- Membuat komponen GUI ----------
    def buat_tampilan(self):
        bg = "#f5f5f5"

        # Judul
        tk.Label(self.root, text="Adventure Path", font=("Segoe UI", 20, "bold"),
                 bg=bg).pack(pady=(15, 0))
        tk.Label(self.root, text="Simulasi Jalur Petualangan Menggunakan NFA",
                 font=("Segoe UI", 10), bg=bg, fg="#555").pack()

        # Peta perjalanan
        self.canvas = tk.Canvas(self.root, width=560, height=260, bg="white",
                                highlightthickness=1, highlightbackground="#ccc")
        self.canvas.pack(padx=20, pady=10)
        self.gambar_peta()

        # Tombol input simbol
        frame_tombol = tk.Frame(self.root, bg=bg)
        frame_tombol.pack(pady=5)

        tombol = [
            ("a : Mulai Perjalanan", "a"),
            ("b : Jalur Hutan → Sungai", "b"),
            ("c : Jalur Gunung → Gua", "c"),
            ("d : Menuju Harta Karun", "d"),
        ]
        for i, (teks, simbol) in enumerate(tombol):
            tk.Button(frame_tombol, text=teks, width=24, font=("Segoe UI", 10),
                      command=lambda s=simbol: self.input_simbol(s)
                      ).grid(row=i // 2, column=i % 2, padx=5, pady=3)

        tk.Button(self.root, text="Ulangi Simulasi", width=20, font=("Segoe UI", 10, "bold"),
                  bg="#e0e0e0", command=self.reset).pack(pady=5)

        # Informasi: input, state aktif, hasil
        self.label_input = tk.Label(self.root, font=("Consolas", 11), bg=bg)
        self.label_input.pack()
        self.label_state = tk.Label(self.root, font=("Consolas", 11), bg=bg)
        self.label_state.pack()
        self.label_hasil = tk.Label(self.root, font=("Segoe UI", 14, "bold"), bg=bg)
        self.label_hasil.pack(pady=5)

        # Riwayat perpindahan state
        tk.Label(self.root, text="Riwayat Perpindahan State:", font=("Segoe UI", 10, "bold"),
                 bg=bg).pack(anchor="w", padx=20)
        self.text_riwayat = tk.Text(self.root, width=68, height=7, font=("Consolas", 10))
        self.text_riwayat.pack(padx=20, pady=(0, 15))

    def gambar_peta(self):
        # Gambar panah sesuai fungsi transisi
        for (asal, simbol), tujuan_set in TRANSISI.items():
            for tujuan in tujuan_set:
                x1, y1 = POSISI[asal]
                x2, y2 = POSISI[tujuan]
                # geser titik agar panah mulai/berakhir di tepi lingkaran
                dx, dy = x2 - x1, y2 - y1
                jarak = (dx ** 2 + dy ** 2) ** 0.5
                ox, oy = dx / jarak * RADIUS, dy / jarak * RADIUS
                self.canvas.create_line(x1 + ox, y1 + oy, x2 - ox, y2 - oy,
                                        arrow=tk.LAST, width=2, fill="#777")
                self.canvas.create_text((x1 + x2) / 2, (y1 + y2) / 2 - 10,
                                        text=simbol, font=("Segoe UI", 11, "bold"), fill="#d32f2f")

        # Gambar lingkaran setiap state
        self.lingkaran = {}
        for state, (x, y) in POSISI.items():
            self.lingkaran[state] = self.canvas.create_oval(
                x - RADIUS, y - RADIUS, x + RADIUS, y + RADIUS,
                fill=WARNA_NORMAL, outline="#333", width=2)
            if state in FINAL_STATE:   # final state digambar lingkaran ganda
                self.canvas.create_oval(x - RADIUS + 5, y - RADIUS + 5,
                                        x + RADIUS - 5, y + RADIUS - 5, outline="#333", width=2)
            self.canvas.create_text(x, y, text=state, font=("Segoe UI", 11, "bold"))
            self.canvas.create_text(x, y + RADIUS + 12, text=STATES[state], font=("Segoe UI", 9))

        # Panah penanda state awal
        x, y = POSISI[STATE_AWAL]
        self.canvas.create_line(x - RADIUS - 30, y, x - RADIUS, y, arrow=tk.LAST, width=2)

    # ---------- Logika interaksi ----------
    def input_simbol(self, simbol):
        """Dipanggil saat tombol simbol ditekan."""
        state_lama = self.state_aktif
        self.state_aktif = langkah(self.state_aktif, simbol)
        self.input_string += simbol

        nomor = len(self.input_string)
        self.text_riwayat.insert(tk.END,
            f"Langkah {nomor}: δ({format_himpunan(state_lama)}, {simbol}) = "
            f"{format_himpunan(self.state_aktif)}   [{ALFABET[simbol]}]\n")
        self.text_riwayat.see(tk.END)
        self.perbarui_tampilan()

    def reset(self):
        """Mengembalikan simulasi ke kondisi awal."""
        self.state_aktif = {STATE_AWAL}
        self.input_string = ""
        self.text_riwayat.delete("1.0", tk.END)
        self.text_riwayat.insert(tk.END, f"Awal: state aktif = {format_himpunan(self.state_aktif)}\n")
        self.perbarui_tampilan()

    def perbarui_tampilan(self):
        # Warnai state yang sedang aktif
        for state, oval in self.lingkaran.items():
            warna = WARNA_AKTIF if state in self.state_aktif else WARNA_NORMAL
            self.canvas.itemconfig(oval, fill=warna)

        self.label_input.config(text=f"Input        : {self.input_string or '(kosong)'}")
        self.label_state.config(text=f"State Aktif  : {format_himpunan(self.state_aktif)}")

        if diterima(self.state_aktif):
            self.label_hasil.config(text="Hasil: DITERIMA", fg="#2e7d32")
        else:
            self.label_hasil.config(text="Hasil: DITOLAK", fg="#c62828")


# =====================================================================
# BAGIAN 4: MENJALANKAN PROGRAM
# =====================================================================

if __name__ == "__main__":
    root = tk.Tk()
    app = AdventurePathApp(root)
    root.mainloop()
