import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [, setLocation] = useLocation();
  const { register, loginWithGoogle } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { fullName, email, password, confirmPassword } = formData;

    if (!fullName || !email || !password || !confirmPassword) {
      setError('Harap isi semua kolom!');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok!');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      await register(email, password, fullName);
      setSuccess('Registrasi berhasil! Silakan periksa email Anda (jika ada verifikasi) atau silakan masuk.');
      setTimeout(() => {
        setLocation('/login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await loginWithGoogle();
    } catch (err) {
      setError(err.message || 'Gagal registrasi dengan Google.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-10">
      <div className="box p-6 sm:p-8 w-full max-w-[550px] border border-gray-300 text-center rounded-3xl sm:rounded-4xl py-10 sm:py-14 flex justify-center items-center shadow-xl shadow-black/5">
        <form onSubmit={handleSubmit} className="w-full max-w-md text-left space-y-4">

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-xs font-semibold">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-xs font-semibold">
              {success}
            </div>
          )}

          <div>
            <h1 className="text-2xl sm:text-[30px] font-sm tracking-wider">Get started on</h1>
            <p className="text-[13px] font-semibold text-[#292D32] mb-3">
              Sign up to manage your products and monitor your business.
            </p>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg p-3 bg-white hover:bg-gray-50 transition mb-4 active:scale-98 cursor-pointer"
            >
              <FcGoogle className="text-2xl" />
              <span className="font-medium text-[#292D32]">Continue with Google</span>
            </button>
          </div>

          <div>
            <label className="block mb-2 font-semibold text-sm">Full Name</label>
            <input
              type="text"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full bg-[#C8C8C8] p-3 rounded-lg outline-none focus:bg-gray-200 transition"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold text-sm">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full bg-[#C8C8C8] p-3 rounded-lg outline-none focus:bg-gray-200 transition"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold text-sm">Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full bg-[#C8C8C8] p-3 rounded-lg outline-none focus:bg-gray-200 transition"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold text-sm">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              className="w-full bg-[#C8C8C8] p-3 rounded-lg outline-none focus:bg-gray-200 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#292D32] text-white p-3 rounded-lg hover:bg-gray-800 transition font-semibold disabled:opacity-50 active:scale-98 cursor-pointer"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>

          <div className="flex justify-center items-center gap-1 pt-2 text-sm">
            <span>Already have an account?</span>
            <Link href="/login" className="text-blue-500 underline hover:text-blue-600">
              Login
            </Link>
          </div>

        </form>
      </div>
    </div>
  );
}
