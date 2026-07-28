import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isAdmin, loading: authLoading, login, loginWithGoogle, checkIsAdmin } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (isAdmin) {
        setLocation('/admin');
      } else {
        setLocation('/profil');
      }
    }
  }, [user, isAdmin, authLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Harap isi email dan password!');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      
      // Cek apakah email yang login adalah admin
      const isAdminUser = await checkIsAdmin(email);
      if (isAdminUser) {
        setLocation('/admin');
      } else {
        setLocation('/profil');
      }
    } catch (err) {
      setError(err.message || 'Gagal login. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await loginWithGoogle();
    } catch (err) {
      setError(err.message || 'Gagal login dengan Google.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-10">
      <div className="border border-gray-300 shadow-xl shadow-black/5 text-center rounded-3xl sm:rounded-4xl p-6 sm:p-8 py-10 sm:py-14 w-full max-w-[550px]">

        <h1 className="text-3xl sm:text-[40px] font-semibold tracking mb-5">Sobat Piko</h1>

        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-[30px] font-semibold mb-1 tracking">Welcome Back!</h1>
          <p className="text-sm text-[#5E6282] px-4 sm:px-12 leading-4">
            Sign in to your account to view your profile, manage your cart, and enjoy seamless shopping at Sobat Piko.
          </p>
        </div>

        <div className="flex justify-center items-center">
          <form onSubmit={handleSubmit} className="w-full max-w-md text-left">
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3 mb-4 font-semibold">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg p-3 bg-white hover:bg-gray-50 transition mb-4 active:scale-98 cursor-pointer"
            >
              <FcGoogle className="text-2xl" />
              <span className="font-medium text-[#292D32]">Continue with Google</span>
            </button>

            <h1 className="mb-2 font-semibold">Email</h1>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#C8C8C8] p-2 border-2 border-[#C8C8C8] rounded-lg mb-4 outline-none focus:border-gray-500"
            />

            <h1 className="mb-2 font-semibold">Password</h1>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#C8C8C8] p-2 border-2 border-[#C8C8C8] rounded-lg outline-none focus:border-gray-500"
            />

            <div className="flex justify-between items-center mt-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="remember"
                  name="remember"
                  className="w-5 h-5 rounded-md"
                />
                <span className="text-sm font-medium">Remember me</span>
              </label>

              <Link
                href="/forgot-password"
                className="text-sm text-[#102943] underline hover:text-blue-600"
              >
                Forgot password?
              </Link>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-[#292D32] text-white p-2 rounded-lg mt-8 sm:mt-10 hover:bg-gray-800 transition active:scale-98 cursor-pointer font-bold disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <div className="flex justify-center items-center gap-1 mt-4 text-sm">
              <span>Don't have an account?</span>
              <Link href="/register" className="text-blue-500 underline hover:text-blue-600">
                Register
              </Link>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
