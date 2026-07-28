import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, User, ShoppingBag, ShieldCheck, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [location] = useLocation();
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'PRODUCTS', path: '/products' },
    { name: 'CONTACT', path: '/contact' },
  ];

  // Tentukan tujuan link ikon user
  const profileLink = !user ? '/login' : isAdmin ? '/admin' : '/profil';

  return (
    <nav className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-400 rounded-md flex-shrink-0" />
            <div className="flex flex-col text-[11px] font-bold leading-tight tracking-wider text-black">
              <span>SLB ANUGERAH</span>
              <span>KARANGANYAR</span>
            </div>
          </Link>

          {/* Nav Links — Desktop */}
          <div className="hidden md:flex space-x-10">
            {navLinks.map((link) => {
              const isActive = location === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`text-[14px] font-bold tracking-widest py-2 relative transition-colors group ${
                    isActive ? 'text-black' : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {link.name}
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-black transition-all duration-300 ${
                    isActive ? 'w-[30px]' : 'w-0 group-hover:w-[60px]'
                  }`} />
                </Link>
              );
            })}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black text-black hover:text-white transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <Link 
              href={profileLink} 
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                isAdmin 
                  ? 'bg-black text-emerald-400 hover:bg-gray-800' 
                  : 'hover:bg-black text-black hover:text-white'
              }`}
              title={isAdmin ? 'Dashboard Admin' : user ? 'Profil Saya' : 'Login'}
            >
              {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </Link>
            <Link 
            href="/cart" 
            className="relative w-8 h-8 rounded-full flex items-center justify-center hover:bg-black text-black hover:text-white transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Hamburger — Mobile only */}
            <button
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center hover:bg-black text-black hover:text-white transition-colors"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-gray-100 ${
          mobileMenuOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0 border-t-0'
        }`}
      >
        <div className="px-4 py-3 space-y-1 bg-white">
          {navLinks.map((link) => {
            const isActive = location === link.path;
            return (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-bold tracking-widest transition-colors ${
                  isActive
                    ? 'bg-black text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-black'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

