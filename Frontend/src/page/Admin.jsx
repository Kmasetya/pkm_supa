import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'wouter';
import { getProducts, createProduct, updateProduct, deleteProduct, getStoreWhatsapp, updateStoreWhatsapp, getAdminList, addAdminAccount, removeAdminAccount } from '../services/api';
import { Plus, Edit2, Trash2, Package, ShieldCheck, LogOut, Search, X, MessageSquare, Save, Check, UserPlus, Users } from 'lucide-react';
import { Link } from 'wouter';

export default function Admin() {
  const { user, isAdmin, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // WhatsApp store settings state
  const [waNumber, setWaNumber] = useState('');
  const [savingWa, setSavingWa] = useState(false);
  const [waSaved, setWaSaved] = useState(false);

  // Admin Management State
  const [adminList, setAdminList] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [adminSuccessMsg, setAdminSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    category: '',
    description: '',
    image: '',
  });

  // Fitur Suara / Audio untuk Tambah/Edit Produk
  const playAudioText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'id-ID';
    utt.rate = 0.88;
    utt.pitch = 1.05;
    window.speechSynthesis.speak(utt);
  };

  useEffect(() => {
    // Jika auth sudah selesai diperiksa dan user belum login / bukan admin -> ke login
    if (!authLoading) {
      if (!user || !isAdmin) {
        setLocation('/login');
      } else {
        fetchProducts();
        fetchWaNumber();
        fetchAdmins();
      }
    }
  }, [user, isAdmin, authLoading]);

  const fetchWaNumber = async () => {
    const num = await getStoreWhatsapp();
    setWaNumber(num || '6283865959118');
  };

  const fetchAdmins = async () => {
    setLoadingAdmins(true);
    try {
      const list = await getAdminList();
      setAdminList(list || []);
    } catch (err) {
      console.error('Failed to load admin list:', err);
    } finally {
      setLoadingAdmins(false);
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setAddingAdmin(true);
    try {
      await addAdminAccount(newAdminEmail.trim(), newAdminPassword);
      setAdminSuccessMsg(`Akun admin ${newAdminEmail.trim()} berhasil ditambahkan!`);
      setNewAdminEmail('');
      setNewAdminPassword('');
      fetchAdmins();
      setTimeout(() => setAdminSuccessMsg(''), 4000);
    } catch (err) {
      alert('Gagal menambahkan admin: ' + err.message);
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (emailToRemove) => {
    if (emailToRemove.toLowerCase() === user?.email?.toLowerCase()) {
      alert('Anda tidak dapat menghapus akun admin Anda sendiri!');
      return;
    }
    if (window.confirm(`Apakah Anda yakin ingin menghapus akses admin untuk ${emailToRemove}?`)) {
      try {
        await removeAdminAccount(emailToRemove);
        fetchAdmins();
      } catch (err) {
        alert('Gagal menghapus admin: ' + err.message);
      }
    }
  };


  const handleSaveWa = async (e) => {
    e.preventDefault();
    if (!waNumber.trim()) return;
    setSavingWa(true);
    try {
      const updated = await updateStoreWhatsapp(waNumber);
      setWaNumber(updated);
      setWaSaved(true);
      setTimeout(() => setWaSaved(false), 3000);
    } catch (err) {
      alert('Gagal menyimpan nomor WhatsApp: ' + err.message);
    } finally {
      setSavingWa(false);
    }
  };


  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(data || []);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation('/login');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title || '',
        price: product.price || '',
        category: product.category || '',
        description: product.description || '',
        image: product.image || '',
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: '',
        price: '',
        category: '',
        description: '',
        image: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await createProduct(formData);
      }
      handleCloseModal();
      fetchProducts();
    } catch (err) {
      alert('Gagal menyimpan produk: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      try {
        await deleteProduct(id);
        fetchProducts();
      } catch (err) {
        alert('Gagal menghapus produk: ' + err.message);
      }
    }
  };

  const filteredProducts = products.filter(p =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading || (!user || !isAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-sm">Memeriksa hak akses admin...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ===== PANDUAN PIKTOGRAM (Petunjuk Visual untuk Siswa SLB) ===== */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <span style={{fontSize:32}}>📖</span>
            <div>
              <h2 className="text-lg font-bold text-blue-900">Panduan Halaman Ini</h2>
              <p className="text-sm text-blue-700">Lihat gambar di bawah untuk tahu fungsi setiap tombol</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl p-3 text-center border border-blue-100 shadow-sm">
              <div style={{fontSize:36}} className="mb-1">➕</div>
              <div className="text-xs font-bold text-gray-700">TAMBAH</div>
              <div className="text-xs text-gray-500">Produk Baru</div>
            </div>
            <div className="bg-white rounded-xl p-3 text-center border border-blue-100 shadow-sm">
              <div style={{fontSize:36}} className="mb-1">✏️</div>
              <div className="text-xs font-bold text-gray-700">UBAH</div>
              <div className="text-xs text-gray-500">Edit Produk</div>
            </div>
            <div className="bg-white rounded-xl p-3 text-center border border-blue-100 shadow-sm">
              <div style={{fontSize:36}} className="mb-1">🗑️</div>
              <div className="text-xs font-bold text-gray-700">HAPUS</div>
              <div className="text-xs text-gray-500">Buang Produk</div>
            </div>
            <div className="bg-white rounded-xl p-3 text-center border border-blue-100 shadow-sm">
              <div style={{fontSize:36}} className="mb-1">🔍</div>
              <div className="text-xs font-bold text-gray-700">CARI</div>
              <div className="text-xs text-gray-500">Temukan Produk</div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <Link href="/piktogram-audio">
              <a className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer">
                <span style={{fontSize:16}}>🔊</span> Buka Panduan Audio Lengkap
              </a>
            </Link>
          </div>

        </div>

        {/* Header Admin */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-black text-white rounded-xl flex items-center justify-center font-bold">
              <span style={{fontSize:28}}>🛡️</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  ✅ Admin Verified
                </span>
              </div>
              <p className="text-sm text-gray-500">👋 Halo! Di sini kamu bisa mengatur produk toko Sobat Piko</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium">👤 {user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
            >
              <span style={{fontSize:16}}>🚪</span> Keluar
            </button>
          </div>
        </div>

        {/* Pengaturan Nomor WhatsApp Toko */}
        <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <span style={{fontSize:30}}>📱</span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">📲 Nomor HP WhatsApp Toko</h3>
                <p className="text-xs text-gray-600">Pembeli akan mengirim pesan ke nomor ini saat memesan</p>
              </div>
            </div>

            <form onSubmit={handleSaveWa} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="Contoh: 6283865959118"
                  className="w-full pl-3 pr-3 py-2.5 bg-white border-2 border-emerald-300 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={savingWa}
                className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-50 text-sm"
              >
                <span style={{fontSize:16}}>{waSaved ? '✅' : '💾'}</span>
                {waSaved ? 'Tersimpan!' : savingWa ? 'Menyimpan...' : 'Simpan'}
              </button>
            </form>
          </div>
        </div>

        {/* Fitur Kelola Akun Admin */}
        <div className="bg-slate-900 text-white border-2 border-slate-700 rounded-2xl p-6 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 text-white">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                  👥 Kelola Akun Admin
                  <span className="bg-indigo-500/30 text-indigo-300 text-xs px-2.5 py-0.5 rounded-full font-medium border border-indigo-500/50">
                    {adminList.length} Admin
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Tambahkan email admin lain yang memiliki hak akses mengelola toko ini</p>
              </div>
            </div>
          </div>

          {adminSuccessMsg && (
            <div className="bg-emerald-900/60 border border-emerald-500 text-emerald-200 text-xs rounded-xl p-3.5 mb-5 font-semibold flex items-center gap-2">
              <span>✅</span> {adminSuccessMsg}
            </div>
          )}

          {/* Form Tambah Admin */}
          <form onSubmit={handleAddAdmin} className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-6">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-indigo-400" /> Tambah Admin Baru
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="Email Admin Baru (cth: admin2@gmail.com)"
                className="sm:col-span-6 bg-slate-900 border border-slate-600 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-indigo-500"
              />
              <input
                type="password"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                placeholder="Password (opsional)"
                className="sm:col-span-3 bg-slate-900 border border-slate-600 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={addingAdmin}
                className="sm:col-span-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-50 text-sm flex items-center justify-center gap-2"
              >
                <span>➕</span> {addingAdmin ? 'Menambahkan...' : 'Tambah Admin'}
              </button>
            </div>
          </form>

          {/* Daftar Admin Terdaftar */}
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-400 mb-3 tracking-wider">Daftar Admin Aktif saat ini:</h4>
            {loadingAdmins ? (
              <p className="text-xs text-slate-400 py-2">Memuat daftar admin...</p>
            ) : adminList.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">Belum ada admin lain terdaftar.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {adminList.map((adm) => {
                  const isCurrent = adm.email.toLowerCase() === user?.email?.toLowerCase();
                  return (
                    <div key={adm.email} className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg">🛡️</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-100 truncate">{adm.email}</p>
                          {isCurrent && (
                            <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800">
                              (Akun Anda)
                            </span>
                          )}
                        </div>
                      </div>

                      {!isCurrent && (
                        <button
                          onClick={() => handleRemoveAdmin(adm.email)}
                          className="px-2.5 py-1 text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-900/60 rounded-lg border border-red-800/50 transition cursor-pointer flex-shrink-0"
                          title="Hapus akses admin ini"
                        >
                          🗑️ Hapus
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          {/* CARI */}
          <div className="relative w-full sm:w-96">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{fontSize:18}}>🔍</span>
            <input
              type="text"
              placeholder="🔍 Cari nama produk atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border-2 border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-black font-medium"
            />
          </div>

          {/* TAMBAH */}
          <button
            onClick={() => handleOpenModal()}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-black hover:bg-gray-800 text-white font-bold px-8 py-3.5 rounded-2xl transition cursor-pointer text-base shadow-md"
          >
            <span style={{fontSize:30}}>➕</span> Tambah Produk Baru
          </button>
        </div>

        {/* Product Table / List */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-gray-50 border-b-2 border-gray-200 px-6 py-4 flex items-center gap-3">
            <span style={{fontSize:26}}>🛍️</span>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Daftar Produk</h3>
              <p className="text-xs text-gray-500">Ini adalah semua barang yang dijual di toko</p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <div style={{fontSize:48}} className="mb-3">⏳</div>
              <p className="font-semibold">Memuat data produk...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div style={{fontSize:56}} className="mb-3">📦</div>
              <p className="font-bold text-gray-700">Tidak ada produk ditemukan.</p>
              <p className="text-sm text-gray-400 mt-1">Tekan tombol ➕ Tambah Produk Baru di atas</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 font-bold text-xs border-b-2 border-gray-200">
                    <tr>
                      <th className="px-6 py-4">🖼️ Gambar</th>
                      <th className="px-6 py-4">📝 Nama Produk</th>
                      <th className="px-6 py-4">🏷️ Kategori</th>
                      <th className="px-6 py-4">💰 Harga</th>
                      <th className="px-6 py-4 text-right">⚙️ Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-yellow-50 transition">
                        <td className="px-6 py-4">
                          <img
                            src={p.image || 'https://via.placeholder.com/60'}
                            alt={p.title}
                            className="w-14 h-14 object-cover rounded-xl border-2 border-gray-200"
                          />
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-900 text-base">{p.title}</td>
                        <td className="px-6 py-4">
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">
                            🏷️ {p.category || 'Umum'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-green-700 text-base">
                          💰 Rp {Number(p.price).toLocaleString('id-ID')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenModal(p)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-xl font-bold transition cursor-pointer text-xs"
                              title="Edit produk ini"
                            >
                              <span style={{fontSize:16}}>✏️</span> Ubah
                            </button>
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-xl font-bold transition cursor-pointer text-xs"
                              title="Hapus produk ini"
                            >
                              <span style={{fontSize:16}}>🗑️</span> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards View */}
              <div className="block md:hidden divide-y divide-gray-100">
                {filteredProducts.map((p) => (
                  <div key={p.id} className="p-4 flex items-center gap-3 hover:bg-yellow-50 transition">
                    <img
                      src={p.image || 'https://via.placeholder.com/60'}
                      alt={p.title}
                      className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm truncate">{p.title}</h4>
                      <p className="text-xs text-green-700 font-bold mt-0.5">
                        Rp {Number(p.price).toLocaleString('id-ID')}
                      </p>
                      <span className="inline-block mt-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        🏷️ {p.category || 'Umum'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => handleOpenModal(p)}
                        className="px-2.5 py-1.5 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg font-bold transition cursor-pointer text-xs flex items-center gap-1"
                      >
                        ✏️ Ubah
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="px-2.5 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-bold transition cursor-pointer text-xs flex items-center gap-1"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Tambah/Edit Produk */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-5xl p-6 md:p-8 shadow-2xl relative border-4 border-yellow-300 max-h-[92vh] overflow-y-auto my-auto">
            {/* Judul Modal dengan Piktogram */}
            <button
              onClick={handleCloseModal}
              className="absolute right-5 top-5 text-gray-400 hover:text-black cursor-pointer text-2xl bg-gray-100 hover:bg-gray-200 w-10 h-10 rounded-full flex items-center justify-center transition"
            >
              ❌
            </button>

            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div className="flex items-center gap-4">
                <span style={{fontSize:54}}>{editingProduct ? '✏️' : '➕'}</span>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingProduct ? 'Ubah / Edit Produk' : 'Tambah Produk Baru'}
                  </h2>
                  <p className="text-sm text-gray-500">{editingProduct ? 'Ganti informasi produk yang ada' : 'Isi semua kolom di bawah ini untuk menambahkan barang ke toko'}</p>
                </div>
              </div>
              
              {/* Tombol Suara Panduan Formulir */}
              <button
                type="button"
                onClick={() => playAudioText(editingProduct ? 'Formulir ubah produk. Ganti nama, harga, kategori, foto, atau deskripsi produk.' : 'Formulir tambah produk baru. Isi kolom nama produk, harga, kategori, pilih foto produk, dan tulis deskripsi produk. Setelah selesai, tekan tombol simpan produk.')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 rounded-xl font-bold text-xs transition cursor-pointer border border-indigo-300 mr-12"
                title="Dengar penjelasan suara formulir ini"
              >
                <span style={{fontSize:20}}>🔊</span> Dengar Suara
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Kolom Kiri: Informasi Dasar & Foto */}
                <div className="space-y-4">
                  {/* Nama Produk */}
                  <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-3 text-base font-bold text-gray-800">
                        <span style={{fontSize:32}}>📝</span> Nama Produk
                      </label>
                      <button
                        type="button"
                        onClick={() => playAudioText('Kolom Nama Produk. Ketikkan nama barang yang ingin kamu jual. Contohnya, Kerajinan Tangan Poci, atau Tas Anyaman Bambu.')}
                        className="flex items-center gap-1 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg text-xs font-bold transition cursor-pointer"
                        title="Dengar suara penjelasan"
                      >
                        🔊 Suara
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full p-3.5 bg-white border-2 border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-black text-sm font-medium"
                      placeholder="Contoh: Kerajinan Tangan Poci"
                    />
                  </div>

                  {/* Harga & Kategori */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <label className="flex items-center gap-2 text-base font-bold text-gray-800">
                          <span style={{fontSize:28}}>💰</span> Harga (Rp)
                        </label>
                        <button
                          type="button"
                          onClick={() => playAudioText('Kolom Harga dalam Rupiah. Masukkan harga jual produk. Contoh lima puluh ribu rupiah, ketik 50000.')}
                          className="px-2.5 py-1 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg text-xs font-bold transition cursor-pointer"
                          title="Dengar suara penjelasan"
                        >
                          🔊
                        </button>
                      </div>
                      <input
                        type="number"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full p-3.5 bg-white border-2 border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-black text-sm font-medium"
                        placeholder="50000"
                      />
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <label className="flex items-center gap-2 text-base font-bold text-gray-800">
                          <span style={{fontSize:28}}>🏷️</span> Kategori
                        </label>
                        <button
                          type="button"
                          onClick={() => playAudioText('Kolom Kategori. Tulis jenis atau kelompok barang ini. Contohnya, Kerajinan, Makanan, atau Pakaian.')}
                          className="px-2.5 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-800 rounded-lg text-xs font-bold transition cursor-pointer"
                          title="Dengar suara penjelasan"
                        >
                          🔊
                        </button>
                      </div>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full p-3.5 bg-white border-2 border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-black text-sm font-medium"
                        placeholder="Kerajinan"
                      />
                    </div>
                  </div>

                  {/* Foto Produk */}
                  <div className="bg-yellow-50 rounded-2xl p-4 border-2 border-yellow-300">
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-3 text-base font-bold text-gray-800">
                        <span style={{fontSize:34}}>🖼️</span> Foto Produk
                      </label>
                      <button
                        type="button"
                        onClick={() => playAudioText('Kolom Foto Produk. Pilih file gambar dari laptop atau HP kamu. Format gambar yang bisa dipilih adalah P-N-G atau J-P-G.')}
                        className="flex items-center gap-1 px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-xs font-bold transition cursor-pointer"
                        title="Dengar suara penjelasan"
                      >
                        🔊 Suara
                      </button>
                    </div>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleImageChange}
                      className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-black file:text-white hover:file:bg-gray-800 cursor-pointer bg-white border-2 border-yellow-300 rounded-xl p-2.5"
                    />
                    {formData.image && (
                      <div className="mt-3 flex items-center gap-4 bg-white rounded-xl p-3 border-2 border-yellow-300 shadow-sm">
                        <img
                          src={formData.image}
                          alt="Preview"
                          className="w-24 h-24 object-cover rounded-xl border-2 border-gray-200"
                        />
                        <div>
                          <span className="text-base font-bold text-green-700 flex items-center gap-1.5">✅ Foto berhasil dipilih!</span>
                          <p className="text-xs text-gray-500 mt-1">Foto ini yang akan tampil di halaman utama toko</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Kolom Kanan: Deskripsi & Tombol Simpan */}
                <div className="flex flex-col justify-between space-y-4">
                  {/* Deskripsi */}
                  <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-3 text-base font-bold text-gray-800">
                        <span style={{fontSize:32}}>📄</span> Deskripsi Produk
                      </label>
                      <button
                        type="button"
                        onClick={() => playAudioText('Kolom Deskripsi Produk. Tulis keterangan lengkap tentang produk ini, seperti bahan, ukuran, atau keunggulannya.')}
                        className="flex items-center gap-1 px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold transition cursor-pointer"
                        title="Dengar suara penjelasan"
                      >
                        🔊 Suara
                      </button>
                    </div>
                    <textarea
                      rows={8}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-4 bg-white border-2 border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-black text-sm font-medium flex-1 resize-none"
                      placeholder="Tulis keterangan lengkap tentang produk ini (bahan, ukuran, cara penggunaan, keunggulan)..."
                    />
                  </div>

                  {/* Tombol Aksi */}
                  <div className="flex items-center justify-end gap-3 pt-3 border-t">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex items-center gap-2.5 px-6 py-3 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer"
                    >
                      <span style={{fontSize:22}}>❌</span> Batal
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2.5 px-8 py-3 text-sm font-bold bg-black text-white rounded-xl hover:bg-gray-800 transition cursor-pointer shadow-lg"
                    >
                      <span style={{fontSize:22}}>💾</span> Simpan Produk
                    </button>
                  </div>
                </div>

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
