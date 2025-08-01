import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
// PERUBAHAN: Impor ikon baru
import { LayoutDashboard, Users, Newspaper, Briefcase, ListChecks } from 'lucide-react';

const AdminLayout = () => {
  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-3">
          <nav className="space-y-1">
            <NavLink to="/admin/dashboard" end className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <LayoutDashboard className="mr-3 h-6 w-6" />
              <span>Review Naskah</span>
            </NavLink>
            {/* PERUBAHAN: Urutan menu diubah */}
            <NavLink to="/admin/projects" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <Briefcase className="mr-3 h-6 w-6" />
              <span>Manajemen Proyek</span>
            </NavLink>
            <NavLink to="/admin/running-projects" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <ListChecks className="mr-3 h-6 w-6" />
              <span>Proyek Berjalan</span>
            </NavLink>
            <NavLink to="/admin/users" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <Users className="mr-3 h-6 w-6" />
              <span>Data Diri Pengguna</span>
            </NavLink>
            <NavLink to="/admin/news" className={({ isActive }) => `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${ isActive ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-50' }`}>
              <Newspaper className="mr-3 h-6 w-6" />
              <span>Input Berita</span>
            </NavLink>
          </nav>
        </aside>
        <div className="lg:col-span-9 mt-6 lg:mt-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
