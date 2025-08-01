// FILE: src/pages/user/UserLayout.js
// DESKRIPSI: Diperbarui untuk menambahkan menu "Kirim Naskah" untuk peran "penulis".

import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Book, User, ClipboardList, Send } from 'lucide-react';

const UserLayout = ({ user }) => {
  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        {/* Sidebar Navigasi */}
        <aside className="lg:col-span-3">
          <nav className="space-y-1">
            {/* Menu untuk Penulis */}
            {user?.role === 'penulis' && (
              <>
                <NavLink to="/dashboard/main" end className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
                  <ClipboardList className="mr-3 h-6 w-6" />
                  <span>Progres Penulisan</span>
                </NavLink>
                <NavLink to="/dashboard/submissions" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
                  <Book className="mr-3 h-6 w-6" />
                  <span>Riwayat Naskah</span>
                </NavLink>
                 <NavLink to="/submit" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
                  <Send className="mr-3 h-6 w-6" />
                  <span>Kirim Naskah Baru</span>
                </NavLink>
              </>
            )}

            {/* Menu untuk Redaksi */}
            {user?.role === 'redaksi' && (
              <NavLink to="/dashboard/main" end className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
                <ClipboardList className="mr-3 h-6 w-6" />
                <span>Progres Pekerjaan</span>
              </NavLink>
            )}

            {/* Menu Data Diri (untuk semua) */}
            <NavLink to="/dashboard/profile" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <User className="mr-3 h-6 w-6" />
              <span>Data Diri</span>
            </NavLink>
          </nav>
        </aside>

        {/* Konten Utama */}
        <div className="lg:col-span-9 mt-6 lg:mt-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default UserLayout;
