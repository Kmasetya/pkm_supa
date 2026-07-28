import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      // Check admin status on page load / refresh
      if (currentSession?.user?.email) {
        const adminStatus = await checkIsAdmin(currentSession.user.email);
        setIsAdmin(adminStatus);
      }
      setLoading(false);
    }).catch(err => {
      console.error('Failed to get Supabase session:', err);
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user?.email) {
        const adminStatus = await checkIsAdmin(currentSession.user.email);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sign in with email and password
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  // Google OAuth Login
  const loginWithGoogle = async () => {
    const redirectTo = import.meta.env.VITE_SITE_URL || window.location.origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      }
    });
    if (error) throw error;
    return data;
  };

  // Sign up with email, password, and optional full name metadata
  const register = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  // Sign out
  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setIsAdmin(false);
  };

  // Update user profile metadata
  const updateProfile = async (profileData) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: profileData,
      });
      if (error) throw error;
      if (data?.user) setUser(data.user);
    } catch (err) {
      console.warn('Failed to update Supabase user metadata, falling back to localStorage:', err.message);
    }
    const key = `user_profile_${user?.id || user?.email || 'guest'}`;
    localStorage.setItem(key, JSON.stringify(profileData));
  };

  // Check if an email is registered as admin in Supabase table `admins` or metadata
  const checkIsAdmin = async (emailToCheck) => {
    try {
      const cleanEmail = emailToCheck?.trim().toLowerCase();
      if (!cleanEmail) return false;

      // 1. Cek dari tabel Supabase `admins` (case-insensitive)
      const { data, error } = await supabase
        .from('admins')
        .select('email')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (data && data.email) {
        return true;
      }

      if (error) {
        console.warn('Peringatan query tabel admins di Supabase (kemungkinan RLS belum di-allow):', error.message);
      }

      // 2. Cek apakah user_metadata di Auth Supabase memiliki role/is_admin
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      const currentUser = currentSession?.user;
      if (currentUser && currentUser.email?.trim().toLowerCase() === cleanEmail) {
        if (currentUser.user_metadata?.role === 'admin' || currentUser.user_metadata?.is_admin === true) {
          return true;
        }
      }
      
      // 3. Cek apakah tersimpan di localStorage local_admin_accounts
      const localStored = localStorage.getItem('local_admin_accounts');
      if (localStored) {
        try {
          const localAdmins = JSON.parse(localStored);
          if (localAdmins.some((a) => a.email.toLowerCase() === cleanEmail)) {
            return true;
          }
        } catch {}
      }
      
      return false;
    } catch (err) {
      console.warn('Error checking admin status:', err);
      return false;
    }
  };


  const value = {
    user,
    session,
    loading,
    isAdmin,
    login,
    loginWithGoogle,
    register,
    logout,
    updateProfile,
    checkIsAdmin,
    isAuthenticated: !!user
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
