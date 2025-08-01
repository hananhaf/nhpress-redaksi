// FILE: src/components/PrivateRoute.js (FILE BARU)
// DESKRIPSI: Komponen untuk melindungi rute berdasarkan status login dan peran pengguna.

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const PrivateRoute = ({ user, requiredRole, allowedRoles, children }) => {
  const location = useLocation();

  // 1. Cek apakah pengguna sudah login
  if (!user) {
    // Arahkan ke halaman login jika belum, simpan lokasi tujuan
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Cek untuk satu peran yang wajib (misalnya, 'admin')
  if (requiredRole && user.role !== requiredRole) {
    // Jika peran tidak cocok, arahkan ke halaman utama
    return <Navigate to="/" replace />;
  }

  // 3. Cek untuk beberapa peran yang diizinkan (misalnya, 'user', 'penulis')
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Jika peran tidak ada dalam daftar yang diizinkan, arahkan ke halaman utama
    return <Navigate to="/" replace />;
  }

  // 4. Jika semua pemeriksaan lolos, tampilkan halaman yang dituju
  return children;
};

export default PrivateRoute;
