// FILE: src/components/Header.js
// DESKRIPSI: Diperbarui dengan navigasi "hamburger menu" untuk mobile.

import React, { useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { User, Menu, X } from 'lucide-react';

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    onLogout();
    setIsMenuOpen(false); // Tutup menu setelah logout
    navigate('/login');
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          
          {/* Logo */}
          <div className="flex-shrink-0">
            <a 
              href="https://nurhidayahpress.id" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-3 text-gray-800 hover:opacity-80 transition-opacity"
            >
              <img 
                className="h-16 w-auto" 
                src="/images/logo.png" 
                alt="Logo NH Press" 
              />
              <span className="font-bold text-xl hidden sm:block">Nur Hidayah Press</span>
            </a>
          </div>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            {/* Nav Links */}
            <DesktopNavLinks user={user} onLogout={handleLogout} />
          </nav>

          {/* Tombol Hamburger Menu (hanya tampil di mobile) */}
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <nav className="px-2 pt-2 pb-4 space-y-1">
            <MobileNavLinks user={user} onLogout={handleLogout} closeMenu={closeMenu} />
          </nav>
        </div>
      )}
    </header>
  );
};

// Komponen terpisah untuk link navigasi desktop
const DesktopNavLinks = ({ user, onLogout }) => (
  <>
    <NavLink to="/" className={({isActive}) => `font-medium transition-colors ${isActive ? 'text-amber-600' : 'text-gray-600 hover:text-amber-600'}`}>
      Home
    </NavLink>
    {user ? (
      <>
        <NavLink to={user.role === 'admin' ? "/admin" : "/dashboard"} className={({isActive}) => `font-medium transition-colors ${isActive ? 'text-amber-600' : 'text-gray-600 hover:text-amber-600'}`}>
          Dashboard
        </NavLink>
        <button onClick={onLogout} className="bg-amber-500 text-white px-5 py-2 rounded-full hover:bg-amber-600 font-semibold transition-colors">
          Logout
        </button>
      </>
    ) : (
      <>
        <NavLink to="/login" className="flex items-center space-x-2 font-medium text-gray-600 hover:text-amber-600 transition-colors">
          <User size={18} />
          <span>Masuk</span>
        </NavLink>
        <NavLink to="/register" className="bg-amber-500 text-white px-5 py-2 rounded-full hover:bg-amber-600 font-semibold transition-colors">
          Daftar
        </NavLink>
      </>
    )}
  </>
);

// Komponen terpisah untuk link navigasi mobile
const MobileNavLinks = ({ user, onLogout, closeMenu }) => (
  <>
    <NavLink to="/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-gray-50">
      Home
    </NavLink>
    {user ? (
      <>
        <NavLink to={user.role === 'admin' ? "/admin" : "/dashboard"} onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-gray-50">
          Dashboard
        </NavLink>
        <button onClick={onLogout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-gray-50">
          Logout
        </button>
      </>
    ) : (
      <>
        <NavLink to="/login" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-gray-50">
          Masuk
        </NavLink>
        <NavLink to="/register" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-gray-50">
          Daftar
        </NavLink>
      </>
    )}
  </>
);

export default Header;
