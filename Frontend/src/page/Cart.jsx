import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from '../data/products';
import { Minus, Plus, Trash2, ShoppingBag, AlertCircle, CheckCircle2, User } from 'lucide-react';
import { useLocation } from 'wouter';
import { getStoreWhatsapp } from '../services/api';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    getStoreWhatsapp();
  }, []);

  const subtotal = totalPrice;
  const shipping = cartItems.length > 0 ? 15000 : 0;
  const total = subtotal + shipping;

  const handleCheckoutWhatsApp = () => {
    if (cartItems.length === 0) return;

    // 1. Cek login
    if (!user) {
      alert('Silakan login terlebih dahulu untuk melakukan checkout.');
      navigate('/login');
      return;
    }

    // 2. Ambil data profil dari user metadata / localStorage
    const key = `user_profile_${user?.id || user?.email || 'guest'}`;
    const savedLocal = localStorage.getItem(key);
    let localProfile = {};
    if (savedLocal) {
      try { localProfile = JSON.parse(savedLocal); } catch {}
    }

    const buyerName = (localProfile.fullName || user?.user_metadata?.full_name || user?.user_metadata?.fullName || '').trim();
    const buyerPhone = (localProfile.phone || user?.user_metadata?.phone || '').trim();
    const buyerAddress = (localProfile.address || user?.user_metadata?.address || '').trim();
    const buyerCountry = localProfile.country || user?.user_metadata?.country || 'Indonesia';

    // 3. Cek kelengkapan profil (Nama, No HP, Alamat)
    if (!buyerName || !buyerPhone || buyerPhone === '-' || !buyerAddress || buyerAddress === '-') {
      alert('Silakan lengkapi profil Anda (Nama Lengkap, No HP, dan Alamat Pengiriman) terlebih dahulu sebelum melakukan checkout.');
      navigate('/profil');
      return;
    }

    // Nomor WA Toko / Admin (diambil dari settings/localStorage)
    const savedWa = localStorage.getItem('store_whatsapp_number') || '6283865959118';
    const phoneNumber = savedWa.replace(/[^0-9]/g, '') || '6283865959118';



    let message = `*PESANAN BARU VIA WEBSITE*\n\n`;

    // Data Pemesan
    message += `DATA PEMESAN & PENGIRIMAN :\n`;
    message += `• Nama: ${buyerName}\n`;
    message += `• No HP: ${buyerPhone}\n`;
    message += `• Alamat: ${buyerAddress}\n`;
    message += `• Negara: ${buyerCountry}\n\n`;

    message += `RINCIAN BELANJA :\n`;
    cartItems.forEach((item, index) => {
      const itemTitle = item.title || item.name || 'Produk';
      const itemPrice = Number(item.price) || 0;
      message += `${index + 1}. ${itemTitle}\n`;
      message += `   Jumlah: ${item.quantity} pcs\n`;
      message += `   Harga: Rp ${itemPrice.toLocaleString('id-ID')}\n\n`;
    });

    message += `-------------------------\n`;
    message += `Subtotal : Rp ${subtotal.toLocaleString('id-ID')}\n`;
    message += `Ongkir : Rp ${shipping.toLocaleString('id-ID')}\n`;
    message += `TOTAL BAYAR : *Rp ${total.toLocaleString('id-ID')}*\n\n`;
    message += `Mohon segera diproses pesanan saya. Terima kasih!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#fff',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        className="cart-container"
      >
        {/* Page Title */}
        <h1
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: '#111',
            margin: '0 0 32px 0',
            letterSpacing: '-0.5px',
          }}
        >
          Keranjang
        </h1>

        {cartItems.length === 0 ? (
          /* ── Empty State ── */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '100px 0',
              gap: 16,
              color: '#9ca3af',
            }}
          >
            <ShoppingBag size={48} strokeWidth={1.2} />
            <p style={{ fontSize: 16, margin: 0 }}>Keranjang kamu masih kosong.</p>
            <button
              onClick={() => navigate('/products')}
              style={{
                marginTop: 8,
                background: '#111',
                color: '#fff',
                border: 'none',
                padding: '12px 28px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Mulai Belanja
            </button>
          </div>
        ) : (
          /* ── Two-Column Layout — responsive ── */
          <div className="cart-grid">
            {/* ── LEFT: Cart Items ── */}
            <div
              style={{
                background: '#f3f4f6',
                borderRadius: 16,
                padding: '24px',
                minHeight: 200,
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 24,
                  paddingBottom: 16,
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                <span style={{ fontSize: 14, color: '#6b7280' }}>
                  {cartItems.reduce((s, i) => s + i.quantity, 0)} item
                </span>
                <button
                  onClick={clearCart}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    fontSize: 13,
                    cursor: 'pointer',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Trash2 size={13} />
                  Hapus semua
                </button>
              </div>

              {/* Item List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {cartItems.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onRemove={removeFromCart}
                    onUpdateQty={updateQuantity}
                  />
                ))}
              </div>
            </div>

            {/* ── RIGHT: Order Summary ── */}
            <div
              style={{
                background: '#f3f4f6',
                borderRadius: 16,
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
              }}
            >
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#111',
                  margin: '0 0 24px 0',
                  paddingBottom: 16,
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                Ringkasan Pesanan
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
                <SummaryRow label="Subtotal" value={formatRupiah(subtotal)} />
                <SummaryRow label="Ongkos Kirim" value={formatRupiah(shipping)} />
                <div
                  style={{
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: 14,
                    marginTop: 4,
                  }}
                >
                  <SummaryRow
                    label="Total"
                    value={formatRupiah(total)}
                    bold
                  />
                </div>
              </div>

              {/* Promo Code */}
              <div style={{ marginTop: 28 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
                  Kode Promo
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    placeholder="Masukkan kode..."
                    style={{
                      flex: 1,
                      border: '1px solid #d1d5db',
                      borderRadius: 8,
                      padding: '10px 12px',
                      fontSize: 13,
                      outline: 'none',
                      background: '#fff',
                    }}
                  />
                  <button
                    style={{
                      background: '#111',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 8,
                      padding: '10px 14px',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Pakai
                  </button>
                </div>
              </div>

              {/* Notification Bubble Chat for Profile Completion */}
              {(() => {
                const key = `user_profile_${user?.id || user?.email || 'guest'}`;
                const savedLocal = localStorage.getItem(key);
                let localProfile = {};
                if (savedLocal) {
                  try { localProfile = JSON.parse(savedLocal); } catch {}
                }
                const checkName = (localProfile.fullName || user?.user_metadata?.full_name || user?.user_metadata?.fullName || '').trim();
                const checkPhone = (localProfile.phone || user?.user_metadata?.phone || '').trim();
                const checkAddress = (localProfile.address || user?.user_metadata?.address || '').trim();
                const isProfileComplete = Boolean(user && checkName && checkPhone && checkPhone !== '-' && checkAddress && checkAddress !== '-');

                if (!user) {
                  return (
                    <div style={{ marginTop: 20, padding: '12px 14px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: '#92400e' }}>
                      <AlertCircle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>Silakan Login Terlebih Dahulu</strong>
                        <p style={{ margin: '2px 0 0 0', fontSize: 12, color: '#b45309' }}>
                          Anda perlu <span onClick={() => navigate('/login')} style={{ textDecoration: 'underline', fontWeight: 'bold', cursor: 'pointer' }}>login</span> dan melengkapi data profil untuk melakukan checkout.
                        </p>
                      </div>
                    </div>
                  );
                }

                if (!isProfileComplete) {
                  return (
                    <div style={{ marginTop: 20, padding: '12px 14px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: '#92400e' }}>
                      <AlertCircle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
                      <div style={{ flex: 1 }}>
                        <strong>Lengkapi Profil Sebelum Checkout!</strong>
                        <p style={{ margin: '2px 0 8px 0', fontSize: 12, color: '#b45309', lineHeight: 1.4 }}>
                          Wajib melengkapi <strong>Nama, No. HP, dan Alamat Pengiriman</strong> terlebih dahulu agar pesan WhatsApp sesuai data Anda.
                        </p>
                        <button
                          onClick={() => navigate('/profil')}
                          style={{
                            background: '#fef3c7',
                            border: '1px solid #fcd34d',
                            color: '#78350f',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '6px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6
                          }}
                        >
                          <User size={13} /> Lengkapi Profil Sekarang &rarr;
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div style={{ marginTop: 20, padding: '10px 14px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#166534' }}>
                    <CheckCircle2 size={16} style={{ color: '#16a34a', flexShrink: 0 }} />
                    <span>Profil Anda (<strong>{checkName}</strong> - {checkPhone}) sudah lengkap & siap checkout.</span>
                  </div>
                );
              })()}

              {/* Checkout Button */}
              <button
                onClick={handleCheckoutWhatsApp}
                style={{
                  marginTop: 14,
                  width: '100%',
                  background: '#25D366',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '14px 0',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: 0.3,
                  transition: 'background 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#1da851')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#25D366')}
              >
                Checkout via WhatsApp
              </button>

              <button
                onClick={() => navigate('/products')}
                style={{
                  marginTop: 10,
                  width: '100%',
                  background: 'none',
                  color: '#6b7280',
                  border: '1px solid #d1d5db',
                  borderRadius: 10,
                  padding: '12px 0',
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#111')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#d1d5db')}
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Responsive styles */}
      <style>{`
        .cart-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 40px 24px 80px;
        }
        .cart-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 24px;
          align-items: flex-start;
        }
        @media (max-width: 768px) {
          .cart-container {
            padding: 24px 16px 60px;
          }
          .cart-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

/* ── Cart Item Component ── */
function CartItem({ item, onRemove, onUpdateQty }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        background: '#fff',
        borderRadius: 12,
        padding: '14px',
        alignItems: 'flex-start',
        transition: 'box-shadow 0.2s',
        boxShadow: hovered ? '0 4px 16px rgba(0,0,0,0.08)' : 'none',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Product Image */}
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 8,
          overflow: 'hidden',
          flexShrink: 0,
          background: '#e5e7eb',
        }}
      >
        <img
          src={item.image}
          alt={item.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Item Details */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            margin: '0 0 4px 0',
            fontSize: 14,
            fontWeight: 600,
            color: '#111',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {item.name}
        </p>
        <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#9ca3af' }}>
          {item.category}
        </p>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#111' }}>
          {formatRupiah(item.price * item.quantity)}
        </p>
      </div>

      {/* Quantity & Remove */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 12,
          flexShrink: 0,
        }}
      >
        {/* Remove */}
        <button
          onClick={() => onRemove(item.id)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#d1d5db',
            padding: 0,
            display: 'flex',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#d1d5db')}
        >
          <Trash2 size={15} />
        </button>

        {/* Quantity Control */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#f3f4f6',
            borderRadius: 8,
            padding: '4px 8px',
          }}
        >
          <button
            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#6b7280',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Minus size={13} />
          </button>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#111', minWidth: 20, textAlign: 'center' }}>
            {item.quantity}
          </span>
          <button
            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#6b7280',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Plus size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Summary Row Component ── */
function SummaryRow({ label, value, bold }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span
        style={{
          fontSize: bold ? 15 : 14,
          color: bold ? '#111' : '#6b7280',
          fontWeight: bold ? 700 : 400,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: bold ? 15 : 14,
          color: '#111',
          fontWeight: bold ? 700 : 500,
        }}
      >
        {value}
      </span>
    </div>
  );
}
