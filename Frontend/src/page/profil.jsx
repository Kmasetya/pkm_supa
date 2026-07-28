import { useState, useEffect } from 'react';
import { ChevronDown, Pencil, LogOut, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'wouter';

const genderOptions = ['Laki-laki', 'Perempuan'];
const countryOptions = ['Indonesia', 'Malaysia', 'Singapura', 'Thailand', 'Filipina', 'Vietnam'];

export default function Profil() {
  const { user, logout, updateProfile } = useAuth();
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.user_metadata?.full_name || user?.user_metadata?.fullName || '',
    phone: user?.user_metadata?.phone || '',
    gender: user?.user_metadata?.gender || '',
    country: user?.user_metadata?.country || '',
    address: user?.user_metadata?.address || '',
  });

  useEffect(() => {
    const key = `user_profile_${user?.id || user?.email || 'guest'}`;
    const savedLocal = localStorage.getItem(key);
    if (savedLocal) {
      try {
        const parsed = JSON.parse(savedLocal);
        setForm((prev) => ({ ...prev, ...parsed }));
      } catch (err) {
        console.error('Failed to parse saved local profile:', err);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      await updateProfile(form);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Gagal menyimpan profil: ' + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setLocation('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email || '';
  const avatarUrl = user?.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=000&color=fff&size=80`;

  const isProfileIncomplete = !form.fullName?.trim() || !form.phone?.trim() || form.phone?.trim() === '-' || !form.address?.trim() || form.address?.trim() === '-';

  return (
    <div className="profil-page">
      <div className="profil-card">
        {isProfileIncomplete && (
          <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 13, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <AlertCircle size={20} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Lengkapi Profil Anda Terlebih Dahulu</strong>
              <div style={{ fontSize: 12, marginTop: 3, color: '#b45309', lineHeight: 1.4 }}>
                Silakan isi <strong>Full Name, No Handphone, dan Alamat</strong> di bawah ini, lalu klik <strong>Simpan Perubahan</strong> agar dapat melakukan checkout pesanan via WhatsApp.
              </div>
            </div>
          </div>
        )}

        {saveSuccess && (
          <div style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Check size={16} /> Data profil berhasil disimpan!
          </div>
        )}

        {/* Header: avatar + name + email + edit */}
        <div className="profil-header">
          <div className="profil-avatar-wrapper">
            <img
              src={avatarUrl}
              alt="avatar"
              className="profil-avatar"
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="profil-name">{displayName}</p>
            <p className="profil-email">{displayEmail}</p>
          </div>

          <div className="profil-header-actions">
            <button
              className="profil-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={14} style={{ marginRight: 6 }} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="profil-form">
          {/* Row 1: Full Name + Phone */}
          <div className="profil-row">
            <div className="profil-field">
              <label className="profil-label">Full Name</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Your Full Name"
                className="profil-input"
              />
            </div>
            <div className="profil-field">
              <label className="profil-label">No Handphone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Your no handphone"
                className="profil-input"
              />
            </div>
          </div>

          {/* Row 2: Gender + Country */}
          <div className="profil-row">
            <div className="profil-field">
              <label className="profil-label">Gender</label>
              <div style={{ position: 'relative' }}>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="profil-select"
                >
                  <option value="" disabled>Your Gender</option>
                  {genderOptions.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#888', pointerEvents: 'none' }} />
              </div>
            </div>

            <div className="profil-field">
              <label className="profil-label">Country</label>
              <div style={{ position: 'relative' }}>
                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className="profil-select"
                >
                  <option value="" disabled>Your Country</option>
                  {countryOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#888', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>

          {/* Row 3: Address */}
          <div className="profil-field">
            <label className="profil-label">Alamat</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Your Address"
              rows={5}
              className="profil-textarea"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          className="profil-save-btn"
          onClick={handleSave}
        >
          Save
        </button>
      </div>

      <style>{`
        .profil-page {
          min-height: 100vh;
          background-color: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }
        .profil-card {
          width: 100%;
          max-width: 920px;
          background-color: #d9d9d9;
          border-radius: 20px;
          padding: 28px 36px 0 36px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .profil-header {
          display: flex;
          align-items: center;
          margin-bottom: 28px;
          gap: 14px;
        }
        .profil-avatar-wrapper {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;
          border: 3px solid #bbb;
        }
        .profil-avatar {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .profil-name {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: #111;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .profil-email {
          margin: 2px 0 0;
          font-size: 13px;
          color: #555;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .profil-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
          flex-shrink: 0;
        }
        .profil-logout-btn {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          background-color: #dc2626;
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        .profil-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .profil-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .profil-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .profil-label {
          font-size: 13px;
          font-weight: 600;
          color: #333;
        }
        .profil-input {
          width: 100%;
          padding: 11px 14px;
          border: none;
          border-radius: 8px;
          background-color: #f9f9f9;
          font-size: 13px;
          color: #333;
          outline: none;
          box-sizing: border-box;
        }
        .profil-select {
          width: 100%;
          padding: 11px 36px 11px 14px;
          border: none;
          border-radius: 8px;
          background-color: #f9f9f9;
          font-size: 13px;
          color: #777;
          outline: none;
          appearance: none;
          cursor: pointer;
          box-sizing: border-box;
        }
        .profil-textarea {
          width: 100%;
          padding: 12px 14px;
          border: none;
          border-radius: 8px;
          background-color: #f9f9f9;
          font-size: 13px;
          color: #333;
          outline: none;
          resize: vertical;
          box-sizing: border-box;
          font-family: inherit;
        }
        .profil-save-btn {
          display: block;
          width: calc(100% + 72px);
          margin-left: -36px;
          margin-top: 28px;
          padding: 18px 0;
          background-color: #2b2b2b;
          color: #fff;
          border: none;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.04em;
          cursor: pointer;
        }

        /* Mobile responsive */
        @media (max-width: 640px) {
          .profil-card {
            padding: 20px 16px 0 16px;
            border-radius: 16px;
          }
          .profil-header {
            flex-wrap: wrap;
            gap: 12px;
          }
          .profil-avatar-wrapper {
            width: 56px;
            height: 56px;
          }
          .profil-header-actions {
            width: 100%;
            margin-left: 0;
          }
          .profil-logout-btn {
            width: 100%;
            justify-content: center;
            padding: 10px 16px;
          }
          .profil-row {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .profil-save-btn {
            width: calc(100% + 32px);
            margin-left: -16px;
          }
        }
      `}</style>
    </div>
  );
}
