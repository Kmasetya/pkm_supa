import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock } from 'lucide-react';

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { user, isAdmin, loading: authLoading, login, checkIsAdmin } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user && isAdmin) {
      setLocation('/admin');
    }
  }, [user, isAdmin, authLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Harap masukkan email dan password admin!');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      
      const isAdminUser = await checkIsAdmin(email);
      if (isAdminUser) {
        setLocation('/admin');
      } else {
        setError('Akses Ditolak! Akun ini bukan merupakan akun Admin terdaftar.');
      }
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali kredensial admin Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 sm:p-6 font-sans">
      <div className="bg-gray-800 border border-gray-700 shadow-2xl rounded-3xl p-6 sm:p-8 w-full max-w-md text-gray-100">
        
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-3 border border-gray-700 shadow-inner">
            <ShieldCheck className="w-9 h-9 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Portal Login Admin</h1>
          <p className="text-xs text-gray-400 mt-1">Area Khusus Pengelola Toko Sobat Piko</p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500/50 text-red-200 text-xs rounded-xl p-3.5 mb-5 font-semibold text-center leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Email Admin</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domain.com"
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Password Admin</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-bold py-3 px-4 rounded-xl transition active:scale-98 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 text-sm shadow-lg shadow-emerald-500/20"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Verifikasi Admin...' : 'Masuk Portal Admin'}
          </button>
        </form>

      </div>
    </div>
  );
}
