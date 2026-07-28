import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import admin from '../assets/audio/admin.ogg';


// =====================================================================
// DATA PIKTOGRAM AUDIO - HALAMAN ADMIN PIXTOGRAM
// Setiap ikon memiliki:
//   - emoji: simbol visual
//   - label: nama singkat (ditampilkan di bawah ikon, teks kecil)
//   - audio: teks yang akan dibacakan (skrip audio lengkap)
//   - kategori: pengelompokan
// =====================================================================
const PIKTOGRAM_DATA = [
  // ─── NAVIGASI & TAMPILAN ─────────────────────────────────────────
  {
    id: 'dashboard',
    emoji: '🛡️',
    label: 'Dashboard Admin',
    kategori: 'Navigasi',
    warna: 'indigo',
    audio: admin,
    teks: 'Ini adalah Halaman Dashboard Admin. Di halaman ini, kamu bisa mengatur semua produk yang dijual di toko Sobat Piko.',
  },
  {
    id: 'panduan',
    emoji: '📖',
    label: 'Panduan',
    kategori: 'Navigasi',
    warna: 'blue',
    audio: 'Panduan halaman ini. Lihat gambar dan simbol di bawah untuk mengetahui fungsi setiap tombol yang ada di halaman admin.',
    teks: 'Panduan halaman ini. Lihat gambar dan simbol di bawah untuk mengetahui fungsi setiap tombol yang ada di halaman admin.',
  },
  {
    id: 'keluar',
    emoji: '🚪',
    label: 'Keluar',
    kategori: 'Navigasi',
    warna: 'red',
    audio: 'Tombol Keluar. Tekan tombol ini untuk keluar dari halaman admin dan kembali ke halaman login.',
    teks: 'Tombol Keluar. Tekan tombol ini untuk keluar dari halaman admin dan kembali ke halaman login.',
  },
  {
    id: 'admin-verified',
    emoji: '✅',
    label: 'Admin Terverifikasi',
    kategori: 'Navigasi',
    warna: 'green',
    audio: 'Admin Terverifikasi. Tanda ini menunjukkan bahwa kamu sudah masuk sebagai admin yang sah dan bisa mengelola produk.',
    teks: 'Admin Terverifikasi. Tanda ini menunjukkan bahwa kamu sudah masuk sebagai admin yang sah dan bisa mengelola produk.',
  },

  // ─── PRODUK ───────────────────────────────────────────────────────
  {
    id: 'tambah',
    emoji: '➕',
    label: 'Tambah Produk',
    kategori: 'Produk',
    warna: 'emerald',
    audio: 'Tombol Tambah Produk Baru. Tekan tombol ini untuk menambahkan barang baru ke dalam toko. Kamu perlu mengisi nama produk, harga, kategori, foto, dan keterangan produk.',
    teks: 'Tombol Tambah Produk Baru. Tekan tombol ini untuk menambahkan barang baru ke dalam toko. Kamu perlu mengisi nama produk, harga, kategori, foto, dan keterangan produk.',
  },
  {
    id: 'ubah',
    emoji: '✏️',
    label: 'Ubah atau Edit',
    kategori: 'Produk',
    warna: 'blue',
    audio: 'Tombol Ubah atau Edit Produk. Tekan tombol ini untuk mengubah informasi produk yang sudah ada, seperti nama, harga, atau foto produk.',
    teks: 'Tombol Ubah atau Edit Produk. Tekan tombol ini untuk mengubah informasi produk yang sudah ada, seperti nama, harga, atau foto produk.',
  },
  {
    id: 'hapus',
    emoji: '🗑️',
    label: 'Hapus Produk',
    kategori: 'Produk',
    warna: 'red',
    audio: 'Tombol Hapus Produk. Tekan tombol ini untuk menghapus atau membuang produk dari toko. Hati-hati, produk yang sudah dihapus tidak bisa dikembalikan.',
    teks: 'Tombol Hapus Produk. Tekan tombol ini untuk menghapus atau membuang produk dari toko. Hati-hati, produk yang sudah dihapus tidak bisa dikembalikan.',
  },
  {
    id: 'daftar-produk',
    emoji: '🛍️',
    label: 'Daftar Produk',
    kategori: 'Produk',
    warna: 'violet',
    audio: 'Daftar Produk. Di sini kamu bisa melihat semua barang yang dijual di toko. Setiap baris menampilkan foto, nama, kategori, dan harga produk.',
    teks: 'Daftar Produk. Di sini kamu bisa melihat semua barang yang dijual di toko. Setiap baris menampilkan foto, nama, kategori, dan harga produk.',
  },
  {
    id: 'tidak-ada-produk',
    emoji: '📦',
    label: 'Belum Ada Produk',
    kategori: 'Produk',
    warna: 'gray',
    audio: 'Belum ada produk. Toko kamu masih kosong. Tekan tombol tambah produk baru untuk mulai menambahkan barang ke toko.',
    teks: 'Belum ada produk. Toko kamu masih kosong. Tekan tombol tambah produk baru untuk mulai menambahkan barang ke toko.',
  },

  // ─── FORMULIR PRODUK ─────────────────────────────────────────────
  {
    id: 'nama-produk',
    emoji: '📝',
    label: 'Nama Produk',
    kategori: 'Formulir',
    warna: 'amber',
    audio: 'Kolom Nama Produk. Ketikkan nama barang yang ingin kamu jual. Contohnya, Kerajinan Tangan Poci, atau Tas Anyaman Bambu.',
    teks: 'Kolom Nama Produk. Ketikkan nama barang yang ingin kamu jual. Contohnya, Kerajinan Tangan Poci, atau Tas Anyaman Bambu.',
  },
  {
    id: 'harga',
    emoji: '💰',
    label: 'Harga (Rp)',
    kategori: 'Formulir',
    warna: 'green',
    audio: 'Kolom Harga dalam Rupiah. Masukkan harga jual produk. Contohnya, lima puluh ribu rupiah, ketik angka 50000.',
    teks: 'Kolom Harga dalam Rupiah. Masukkan harga jual produk. Contohnya, lima puluh ribu rupiah, ketik angka 50000.',
  },
  {
    id: 'kategori-form',
    emoji: '🏷️',
    label: 'Kategori',
    kategori: 'Formulir',
    warna: 'cyan',
    audio: 'Kolom Kategori. Tulis jenis atau kelompok barang ini. Contohnya, Kerajinan, Makanan, Minuman, atau Pakaian.',
    teks: 'Kolom Kategori. Tulis jenis atau kelompok barang ini. Contohnya, Kerajinan, Makanan, Minuman, atau Pakaian.',
  },
  {
    id: 'foto',
    emoji: '🖼️',
    label: 'Foto Produk',
    kategori: 'Formulir',
    warna: 'yellow',
    audio: 'Kolom Foto Produk. Pilih file gambar dari perangkat kamu. Format yang diterima adalah P-N-G, J-P-G, atau W-E-B-P. Foto ini akan tampil di halaman toko.',
    teks: 'Kolom Foto Produk. Pilih file gambar dari perangkat kamu. Format yang diterima adalah P-N-G, J-P-G, atau W-E-B-P. Foto ini akan tampil di halaman toko.',
  },
  {
    id: 'deskripsi',
    emoji: '📄',
    label: 'Deskripsi',
    kategori: 'Formulir',
    warna: 'slate',
    audio: 'Kolom Deskripsi Produk. Tulis keterangan singkat tentang produk ini. Jelaskan bahan, ukuran, atau keunggulan produk agar pembeli tertarik.',
    teks: 'Kolom Deskripsi Produk. Tulis keterangan singkat tentang produk ini. Jelaskan bahan, ukuran, atau keunggulan produk agar pembeli tertarik.',
  },
  {
    id: 'simpan',
    emoji: '💾',
    label: 'Simpan',
    kategori: 'Formulir',
    warna: 'darkblue',
    audio: 'Tombol Simpan. Setelah mengisi semua kolom, tekan tombol ini untuk menyimpan produk ke dalam toko.',
    teks: 'Tombol Simpan. Setelah mengisi semua kolom, tekan tombol ini untuk menyimpan produk ke dalam toko.',
  },
  {
    id: 'batal',
    emoji: '❌',
    label: 'Batal',
    kategori: 'Formulir',
    warna: 'gray',
    audio: 'Tombol Batal. Tekan tombol ini untuk membatalkan pengisian formulir dan kembali ke halaman daftar produk.',
    teks: 'Tombol Batal. Tekan tombol ini untuk membatalkan pengisian formulir dan kembali ke halaman daftar produk.',
  },

  // ─── PENCARIAN ────────────────────────────────────────────────────
  {
    id: 'cari',
    emoji: '🔍',
    label: 'Cari Produk',
    kategori: 'Pencarian',
    warna: 'indigo',
    audio: 'Kolom Cari Produk. Ketikkan nama produk atau kategori yang ingin kamu temukan. Hasil pencarian akan langsung muncul di daftar produk di bawah.',
    teks: 'Kolom Cari Produk. Ketikkan nama produk atau kategori yang ingin kamu temukan. Hasil pencarian akan langsung muncul di daftar produk di bawah.',
  },

  // ─── WHATSAPP ────────────────────────────────────────────────────
  {
    id: 'whatsapp',
    emoji: '📱',
    label: 'Nomor WhatsApp',
    kategori: 'WhatsApp',
    warna: 'emerald',
    audio: 'Pengaturan Nomor WhatsApp Toko. Di sini kamu bisa mengubah nomor handphone WhatsApp toko. Pembeli akan mengirim pesan ke nomor ini saat mereka memesan produk.',
    teks: 'Pengaturan Nomor WhatsApp Toko. Di sini kamu bisa mengubah nomor handphone WhatsApp toko. Pembeli akan mengirim pesan ke nomor ini saat mereka memesan produk.',
  },
  {
    id: 'simpan-wa',
    emoji: '💾',
    label: 'Simpan Nomor WA',
    kategori: 'WhatsApp',
    warna: 'emerald',
    audio: 'Tombol Simpan Nomor WhatsApp. Setelah memasukkan nomor baru, tekan tombol ini untuk menyimpan perubahan nomor WhatsApp toko.',
    teks: 'Tombol Simpan Nomor WhatsApp. Setelah memasukkan nomor baru, tekan tombol ini untuk menyimpan perubahan nomor WhatsApp toko.',
  },
  {
    id: 'tersimpan',
    emoji: '✅',
    label: 'Tersimpan!',
    kategori: 'WhatsApp',
    warna: 'green',
    audio: 'Tersimpan! Nomor WhatsApp toko sudah berhasil diperbarui. Pembeli sekarang akan diarahkan ke nomor yang baru.',
    teks: 'Tersimpan! Nomor WhatsApp toko sudah berhasil diperbarui. Pembeli sekarang akan diarahkan ke nomor yang baru.',
  },

  // ─── STATUS & INFO ───────────────────────────────────────────────
  {
    id: 'loading',
    emoji: '⏳',
    label: 'Memuat...',
    kategori: 'Status',
    warna: 'amber',
    audio: 'Sedang memuat data produk. Mohon tunggu sebentar, sistem sedang mengambil data dari server.',
    teks: 'Sedang memuat data produk. Mohon tunggu sebentar, sistem sedang mengambil data dari server.',
  },
  {
    id: 'gambar-produk',
    emoji: '🖼️',
    label: 'Gambar Produk',
    kategori: 'Status',
    warna: 'purple',
    audio: 'Kolom Gambar Produk. Ini menampilkan foto dari setiap produk yang ada di toko.',
    teks: 'Kolom Gambar Produk. Ini menampilkan foto dari setiap produk yang ada di toko.',
  },
  {
    id: 'aksi',
    emoji: '⚙️',
    label: 'Aksi / Tombol',
    kategori: 'Status',
    warna: 'gray',
    audio: 'Kolom Aksi. Di kolom ini terdapat tombol Ubah dan tombol Hapus untuk mengatur setiap produk.',
    teks: 'Kolom Aksi. Di kolom ini terdapat tombol Ubah dan tombol Hapus untuk mengatur setiap produk.',
  },
  {
    id: 'profil-admin',
    emoji: '👤',
    label: 'Akun Admin',
    kategori: 'Status',
    warna: 'indigo',
    audio: 'Akun Admin. Ini menampilkan alamat email yang sedang digunakan untuk masuk sebagai admin.',
    teks: 'Akun Admin. Ini menampilkan alamat email yang sedang digunakan untuk masuk sebagai admin.',
  },
  {
    id: 'foto-dipilih',
    emoji: '✅',
    label: 'Foto Dipilih!',
    kategori: 'Status',
    warna: 'green',
    audio: 'Foto berhasil dipilih! Foto produk sudah siap. Ini adalah foto yang akan tampil di halaman toko.',
  },
  {
    id: 'toko-header',
    emoji: '🛒',
    label: 'Toko Sobat Piko',
    kategori: 'Status',
    warna: 'violet',
    audio: 'Selamat datang di Toko Sobat Piko. Ini adalah toko online untuk produk-produk karya siswa berkebutuhan khusus.',
  },
];

// ─── WARNA PER TEMA ────────────────────────────────────────────────
const WARNA_MAP = {
  indigo:   { bg: '#eef2ff', border: '#a5b4fc', text: '#3730a3', badge: '#6366f1' },
  blue:     { bg: '#eff6ff', border: '#93c5fd', text: '#1e40af', badge: '#3b82f6' },
  red:      { bg: '#fff1f2', border: '#fca5a5', text: '#991b1b', badge: '#ef4444' },
  green:    { bg: '#f0fdf4', border: '#86efac', text: '#14532d', badge: '#22c55e' },
  emerald:  { bg: '#ecfdf5', border: '#6ee7b7', text: '#065f46', badge: '#10b981' },
  violet:   { bg: '#f5f3ff', border: '#c4b5fd', text: '#4c1d95', badge: '#8b5cf6' },
  purple:   { bg: '#faf5ff', border: '#d8b4fe', text: '#581c87', badge: '#a855f7' },
  amber:    { bg: '#fffbeb', border: '#fcd34d', text: '#78350f', badge: '#f59e0b' },
  yellow:   { bg: '#fefce8', border: '#fde047', text: '#713f12', badge: '#eab308' },
  cyan:     { bg: '#ecfeff', border: '#67e8f9', text: '#164e63', badge: '#06b6d4' },
  slate:    { bg: '#f8fafc', border: '#94a3b8', text: '#1e293b', badge: '#64748b' },
  gray:     { bg: '#f9fafb', border: '#d1d5db', text: '#374151', badge: '#6b7280' },
  darkblue: { bg: '#1e3a5f', border: '#2563eb', text: '#e0f2fe', badge: '#3b82f6' },
};

const KATEGORI_LIST = ['Semua', 'Navigasi', 'Produk', 'Formulir', 'Pencarian', 'WhatsApp', 'Status'];
const KATEGORI_EMOJI = {
  Semua: '🌐', Navigasi: '🧭', Produk: '📦', Formulir: '📋',
  Pencarian: '🔍', WhatsApp: '📱', Status: 'ℹ️',
};

// ─── KOMPONEN UTAMA ────────────────────────────────────────────────
export default function PiktogramAudio() {
  const [activeKategori, setActiveKategori] = useState('Semua');
  const [playingId, setPlayingId] = useState(null);
  const [lastPlayed, setLastPlayed] = useState(null);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(0.85);
  const [searchQuery, setSearchQuery] = useState('');
  const utteranceRef = useRef(null);
  const audioElemRef = useRef(null); // untuk file audio (.ogg/.mp3)

  // Bersihkan semua audio saat komponen unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      if (audioElemRef.current) {
        audioElemRef.current.pause();
        audioElemRef.current = null;
      }
    };
  }, []);

  // Sinkronkan volume ke audio element yang sedang berjalan
  useEffect(() => {
    if (audioElemRef.current) audioElemRef.current.volume = volume;
  }, [volume]);

  /**
   * playAudio — otomatis deteksi jenis audio:
   *   - Jika item.audio adalah string URL/path file → mainkan via HTMLAudioElement
   *   - Jika item.audio adalah string teks biasa   → gunakan Web Speech API
   */
  const playAudio = (item) => {
    // Hentikan apapun yang sedang berjalan
    window.speechSynthesis?.cancel();
    if (audioElemRef.current) {
      audioElemRef.current.pause();
      audioElemRef.current.currentTime = 0;
    }

    // Toggle off jika ikon yang sama ditekan lagi
    if (playingId === item.id) {
      setPlayingId(null);
      return;
    }

    setPlayingId(item.id);
    setLastPlayed(item);

    // ── MODE 1: File audio (import menghasilkan path seperti "/assets/audio/admin.ogg")
    const isFilePath =
      typeof item.audio !== 'string' ||
      item.audio.startsWith('/') ||
      item.audio.startsWith('data:') ||
      item.audio.match(/\.(ogg|mp3|wav|m4a|aac|webm)$/i);

    if (isFilePath) {
      const el = new Audio(item.audio);
      el.volume = volume;
      el.onended = () => setPlayingId(null);
      el.onerror = () => {
        console.warn('Gagal memutar file audio:', item.audio);
        setPlayingId(null);
      };
      audioElemRef.current = el;
      el.play().catch(() => setPlayingId(null));
      return;
    }

    // ── MODE 2: Web Speech API (teks biasa)
    if (!window.speechSynthesis) {
      alert('Browser kamu belum mendukung fitur suara. Coba gunakan Google Chrome.');
      setPlayingId(null);
      return;
    }
    const utt = new SpeechSynthesisUtterance(item.audio);
    utt.lang = 'id-ID';
    utt.volume = volume;
    utt.rate = rate;
    utt.pitch = 1.05;
    utt.onend = () => setPlayingId(null);
    utt.onerror = () => setPlayingId(null);
    utteranceRef.current = utt;
    window.speechSynthesis.speak(utt);
  };

  const stopAll = () => {
    window.speechSynthesis?.cancel();
    if (audioElemRef.current) {
      audioElemRef.current.pause();
      audioElemRef.current.currentTime = 0;
    }
    setPlayingId(null);
  };

  const filtered = PIKTOGRAM_DATA.filter(item => {
    const matchKat = activeKategori === 'Semua' || item.kategori === activeKategori;
    // Hanya cari teks jika audio adalah string teks (bukan file path)
    const audioText = typeof item.audio === 'string' && !item.audio.match(/\.(ogg|mp3|wav|m4a|aac|webm)$/i)
      ? item.audio : '';
    const matchQ =
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audioText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchKat && matchQ;
  });

  return (
    <div style={S.page}>
      {/* ── HERO ───────────────────────────────────────────────────── */}
      <div style={S.hero}>
        {/* Tombol Navigasi Kembali */}
        <div style={{ maxWidth: 1100, margin: '0 auto 16px', textAlign: 'left' }}>
          <Link href="/admin">
            <a style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255, 255, 255, 0.18)',
              color: '#fff',
              padding: '8px 16px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              transition: 'all 0.2s',
            }}>
              <span>⬅️</span> Kembali ke Admin
            </a>
          </Link>
        </div>

        <div style={S.heroBadge}>📢 Pixtogram Audio Guide</div>
        <h1 style={S.heroTitle}>🔊 Panduan Suara Admin</h1>
        <p style={S.heroSub}>
          Tekan ikon untuk mendengar penjelasan suara · Belajar lebih mudah dan menyenangkan!
        </p>

        {/* Mini player */}
        {lastPlayed && (
          <div style={S.playerBar}>
            <span style={{ fontSize: 32 }}>{lastPlayed.emoji}</span>
            <div style={S.playerInfo}>
              <span style={S.playerLabel}>{lastPlayed.label}</span>
              <span style={S.playerStatus}>
                {playingId === lastPlayed.id ? '🔊 Sedang diputar...' : '⏸ Selesai diputar'}
              </span>
            </div>
            {playingId && (
              <button style={S.stopBtn} onClick={stopAll}>⏹ Stop</button>
            )}
          </div>
        )}
      </div>

      {/* ── KONTROL AUDIO ─────────────────────────────────────────── */}
      <div style={S.controlsBar}>
        {/* Search */}
        <div style={S.searchWrap}>
          <span style={{ fontSize: 16 }}>🔍</span>
          <input
            style={S.searchInput}
            placeholder="Cari piktogram..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button style={S.clearBtn} onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        {/* Volume */}
        <div style={S.sliderGroup}>
          <span style={S.sliderLabel}>🔊</span>
          <input type="range" min="0" max="1" step="0.1"
            value={volume} onChange={e => setVolume(Number(e.target.value))}
            style={S.slider} title={`Volume: ${Math.round(volume * 100)}%`}
          />
          <span style={S.sliderVal}>{Math.round(volume * 100)}%</span>
        </div>

        {/* Rate */}
        <div style={S.sliderGroup}>
          <span style={S.sliderLabel}>⚡</span>
          <input type="range" min="0.5" max="1.5" step="0.05"
            value={rate} onChange={e => setRate(Number(e.target.value))}
            style={S.slider} title={`Kecepatan: ${rate.toFixed(2)}x`}
          />
          <span style={S.sliderVal}>{rate.toFixed(2)}x</span>
        </div>

        <span style={S.countBadge}>{filtered.length} ikon</span>
      </div>

      {/* ── FILTER KATEGORI ─────────────────────────────────────────── */}
      <div style={S.filterBar}>
        {KATEGORI_LIST.map(kat => (
          <button
            key={kat}
            onClick={() => setActiveKategori(kat)}
            style={activeKategori === kat ? { ...S.filterBtn, ...S.filterBtnActive } : S.filterBtn}
          >
            {KATEGORI_EMOJI[kat]} {kat}
          </button>
        ))}
      </div>

      {/* ── GRID PIKTOGRAM ─────────────────────────────────────────── */}
      <div style={S.grid}>
        {filtered.length === 0 ? (
          <div style={S.empty}>
            <span style={{ fontSize: 48 }}>😕</span>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: '#6b7280' }}>
              Piktogram tidak ditemukan
            </p>
          </div>
        ) : (
          filtered.map(item => {
            const w = WARNA_MAP[item.warna] || WARNA_MAP.gray;
            const isPlaying = playingId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => playAudio(item)}
                title={`▶ ${item.label}\n\n"${item.teks || item.audio}"`}
                style={{
                  ...S.card,
                  backgroundColor: w.bg,
                  borderColor: isPlaying ? w.badge : w.border,
                  borderWidth: isPlaying ? 3 : 2,
                  transform: isPlaying ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: isPlaying
                    ? `0 0 0 4px ${w.badge}35, 0 10px 30px ${w.badge}25`
                    : '0 2px 8px rgba(0,0,0,0.05)',
                  zIndex: isPlaying ? 2 : 1,
                }}
              >
                {/* Gelombang suara animasi saat playing */}
                {isPlaying && (
                  <>
                    <span style={{ ...S.wave, borderColor: w.badge, animationDelay: '0s' }} />
                    <span style={{ ...S.wave, borderColor: w.badge, animationDelay: '0.3s', opacity: 0.6 }} />
                  </>
                )}

                {/* Indikator play */}
                <span style={{ ...S.playDot, backgroundColor: isPlaying ? w.badge : '#e5e7eb' }}>
                  {isPlaying ? '🔊' : '▶'}
                </span>

                {/* Emoji besar */}
                <span style={S.emoji}>{item.emoji}</span>

                {/* Label kecil */}
                <span style={{ ...S.label, color: w.text }}>{item.label}</span>

                {/* Badge kategori */}
                <span style={{
                  ...S.badge,
                  background: w.badge + '20',
                  color: w.badge,
                }}>
                  {item.kategori}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* ── CATATAN TEKS AUDIO ────────────────────────────────────── */}
      {lastPlayed && (
        <div style={S.scriptBox}>
          <h3 style={S.scriptTitle}>📜 Skrip Audio Terakhir Diputar</h3>
          <div style={S.scriptItem}>
            <span style={{ fontSize: 28 }}>{lastPlayed.emoji}</span>
            <div>
              <p style={S.scriptLabel}>{lastPlayed.label}</p>
              <p style={S.scriptText}>"{lastPlayed.teks || lastPlayed.audio}"</p>
            </div>
          </div>
        </div>
      )}

      {/* ── DAFTAR SEMUA SKRIP AUDIO (untuk referensi) ───────────── */}
      <div style={S.allScripts}>
        <h3 style={S.scriptTitle}>📋 Semua Teks Skrip Audio Admin Pixtogram</h3>
        <div style={S.scriptGrid}>
          {PIKTOGRAM_DATA.map(item => {
            const w = WARNA_MAP[item.warna] || WARNA_MAP.gray;
            return (
              <div key={item.id + '-script'} style={{
                ...S.scriptCard,
                borderLeft: `4px solid ${w.badge}`,
                background: w.bg,
              }}>
                <div style={S.scriptHeader}>
                  <span style={{ fontSize: 22 }}>{item.emoji}</span>
                  <span style={{ ...S.scriptCardLabel, color: w.text }}>{item.label}</span>
                  <button
                    onClick={() => playAudio(item)}
                    style={{ ...S.scriptPlayBtn, background: w.badge }}
                    title="Putar audio"
                  >
                    {playingId === item.id ? '⏸' : '▶'}
                  </button>
                </div>
                <p style={S.scriptBody}>{item.teks || item.audio}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── FOOTER ────────────────────────────────────────────────── */}
      <div style={S.footer}>
        <span style={{ fontSize: 20 }}>💡</span>
        <p style={{ margin: 0, fontSize: 12, color: '#92400e' }}>
          <strong>Cara pakai:</strong> Tekan ikon untuk mendengar penjelasan.
          Tekan lagi untuk berhenti. Gunakan filter kategori untuk menyaring ikon.
          Gunakan slider untuk mengatur volume dan kecepatan bicara.
        </p>
      </div>

      {/* CSS Animations via style tag */}
      <style>{`
        @keyframes waveExpand {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── STYLES ────────────────────────────────────────────────────────
const S = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #f0f4ff 0%, #fafafa 50%, #fff7ed 100%)',
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    paddingBottom: 48,
  },

  // Hero header
  hero: {
    background: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 60%, #4f46e5 100%)',
    padding: '36px 24px 28px',
    textAlign: 'center',
    color: '#fff',
  },
  heroBadge: {
    display: 'inline-block',
    background: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    padding: '4px 18px',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 'clamp(22px, 5vw, 38px)',
    fontWeight: 900,
    margin: '0 0 8px',
    letterSpacing: '-0.5px',
  },
  heroSub: {
    fontSize: 14,
    opacity: 0.8,
    margin: 0,
  },

  // Player bar (last played)
  playerBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 16,
    padding: '10px 16px',
    marginTop: 20,
    maxWidth: 480,
    marginInline: 'auto',
    backdropFilter: 'blur(8px)',
  },
  playerInfo: { flex: 1, textAlign: 'left' },
  playerLabel: { display: 'block', fontWeight: 700, fontSize: 14 },
  playerStatus: { display: 'block', fontSize: 11, opacity: 0.75 },
  stopBtn: {
    background: 'rgba(239,68,68,0.3)',
    border: '1px solid rgba(239,68,68,0.5)',
    borderRadius: 10,
    color: '#fff',
    padding: '5px 12px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },

  // Controls bar
  controlsBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fff',
    padding: '12px 20px',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: '#f3f4f6',
    borderRadius: 12,
    padding: '8px 12px',
    border: '2px solid #e5e7eb',
  },
  searchInput: {
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: 14,
    fontFamily: 'inherit',
    width: 150,
  },
  clearBtn: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: '#6b7280',
    fontSize: 14,
    fontFamily: 'inherit',
    padding: 0,
  },
  sliderGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  sliderLabel: { fontSize: 16 },
  slider: { width: 80, accentColor: '#4f46e5', cursor: 'pointer' },
  sliderVal: { fontSize: 11, color: '#6b7280', minWidth: 32, fontWeight: 600 },
  countBadge: {
    background: '#4f46e5',
    color: '#fff',
    borderRadius: 999,
    padding: '3px 12px',
    fontSize: 12,
    fontWeight: 700,
  },

  // Filter bar
  filterBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 10,
    padding: '16px 20px',
    justifyContent: 'center',
    background: '#fafafa',
    borderBottom: '1px solid #f0f0f0',
  },
  filterBtn: {
    background: '#fff',
    border: '2px solid #e5e7eb',
    borderRadius: 999,
    padding: '8px 18px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    color: '#374151',
    fontFamily: 'inherit',
    transition: 'all 0.15s',
  },
  filterBtnActive: {
    background: '#4f46e5',
    borderColor: '#4f46e5',
    color: '#fff',
    boxShadow: '0 2px 10px #4f46e540',
  },

  // Piktogram grid
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
    gap: 16,
    padding: '20px 20px 16px',
    maxWidth: 1200,
    margin: '0 auto',
  },
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 22,
    borderStyle: 'solid',
    padding: '24px 12px 16px',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
    overflow: 'hidden',
    fontFamily: 'inherit',
    minHeight: 155,
    outline: 'none',
  },
  wave: {
    position: 'absolute',
    inset: -2,
    borderRadius: 24,
    borderWidth: 3,
    borderStyle: 'solid',
    pointerEvents: 'none',
    animation: 'waveExpand 1.2s ease-out infinite',
  },
  playDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    transition: 'all 0.2s',
    color: '#fff',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  },
  emoji: {
    fontSize: 58,
    lineHeight: 1,
    userSelect: 'none',
    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.15))',
    transform: 'scale(1)',
    transition: 'transform 0.2s',
  },
  label: {
    fontSize: 11.5,
    fontWeight: 800,
    textAlign: 'center',
    lineHeight: 1.3,
    maxWidth: 125,
    letterSpacing: '0.2px',
  },
  badge: {
    fontSize: 9,
    fontWeight: 800,
    borderRadius: 999,
    padding: '2px 9px',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },

  // Empty state
  empty: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '48px 24px',
    color: '#9ca3af',
  },

  // Skrip audio box
  scriptBox: {
    maxWidth: 1100,
    margin: '8px auto 0',
    padding: '0 16px',
  },
  scriptTitle: {
    fontSize: 14,
    fontWeight: 800,
    color: '#1f2937',
    margin: '16px 0 10px',
    padding: '12px 16px',
    background: '#f9fafb',
    borderRadius: 12,
    border: '1px solid #e5e7eb',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  scriptItem: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
    background: '#fff',
    borderRadius: 12,
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
  },
  scriptLabel: {
    fontWeight: 700,
    fontSize: 13,
    margin: '0 0 4px',
    color: '#111827',
  },
  scriptText: {
    fontSize: 12,
    color: '#374151',
    margin: 0,
    lineHeight: 1.6,
    fontStyle: 'italic',
  },

  // All scripts reference section
  allScripts: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 16px',
  },
  scriptGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 10,
  },
  scriptCard: {
    borderRadius: 12,
    padding: '12px 14px',
    border: '1px solid #e5e7eb',
  },
  scriptHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  scriptCardLabel: {
    fontWeight: 700,
    fontSize: 12,
    flex: 1,
  },
  scriptPlayBtn: {
    border: 'none',
    borderRadius: 8,
    color: '#fff',
    width: 28,
    height: 28,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  scriptBody: {
    fontSize: 11,
    color: '#4b5563',
    margin: 0,
    lineHeight: 1.6,
  },

  // Footer
  footer: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    background: '#fffbeb',
    border: '1px solid #fcd34d',
    borderRadius: 14,
    padding: '12px 16px',
    maxWidth: 1100,
    margin: '16px auto 0',
    color: '#92400e',
  },
};
