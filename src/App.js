// FILE: src/App.js
// DESKRIPSI: File utama aplikasi yang mengatur semua routing dan state login.

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from "firebase/auth";
import { auth } from './firebase'; // Pastikan import dari firebase.js
import { getUserProfile, logout } from './services/firebaseService';
import './App.css';

// Import Komponen & Halaman
import Header from './components/Header';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// Import Halaman User, Penulis, dan Redaksi
import UserLayout from './pages/user/UserLayout';
import UserDashboard from './pages/user/UserDashboard';
import AuthorDashboard from './pages/user/AuthorDashboard';
import EditorialDashboard from './pages/user/EditorialDashboard';
import UserProfilePage from './pages/user/UserProfilePage';
import SubmissionForm from './pages/user/SubmissionForm';

// Import Halaman Admin
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserListPage from './pages/admin/UserListPage';
import ReviewPage from './pages/admin/ReviewPage';
import NewsManagementPage from './pages/admin/NewsManagementPage';
import ProjectManagementPage from './pages/admin/ProjectManagementPage';
import RunningProjectsPage from './pages/admin/RunningProjectsPage';
// PERBAIKAN: Menambahkan import yang hilang
import CategoryManagementPage from './pages/admin/CategoryManagementPage';


function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
            const userProfile = await getUserProfile(firebaseUser.uid);
            setUser(userProfile);
        } catch (error) {
            console.error("Gagal mengambil profil:", error);
            await logout();
            setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  if (loading) {
      return <div className="flex justify-center items-center h-screen">Memuat Aplikasi...</div>;
  }
  
  const renderUserDashboard = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'penulis':
        return <AuthorDashboard user={user} />;
      case 'redaksi':
        return <EditorialDashboard user={user} />;
      default: // 'user' role
        return <UserDashboard user={user} />;
    }
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header user={user} onLogout={handleLogout} />
        <main className="flex-grow">
          <Routes>
            {/* Rute Publik */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/submit" element={<PrivateRoute user={user} allowedRoles={['user', 'penulis']}><SubmissionForm user={user} /></PrivateRoute>} />

            {/* Rute Dasbor untuk User, Penulis, dan Redaksi */}
            <Route 
              path="/dashboard" 
              element={<PrivateRoute user={user} allowedRoles={['user', 'penulis', 'redaksi']}><UserLayout user={user} /></PrivateRoute>}
            >
              <Route index element={<Navigate to="main" replace />} /> 
              <Route path="main" element={renderUserDashboard()} />
              <Route path="profile" element={<UserProfilePage user={user} />} />
              {/* Rute tambahan untuk riwayat naskah penulis */}
              <Route path="submissions" element={<PrivateRoute user={user} allowedRoles={['penulis']}><UserDashboard user={user} /></PrivateRoute>} />
            </Route>

            {/* Rute Dasbor Admin */}
            <Route 
              path="/admin" 
              element={<PrivateRoute user={user} requiredRole="admin"><AdminLayout /></PrivateRoute>}
            >
              <Route index element={<Navigate to="dashboard" replace />} /> 
              <Route path="dashboard" element={<AdminDashboard user={user} />} />
              <Route path="projects" element={<ProjectManagementPage />} />
              <Route path="running-projects" element={<RunningProjectsPage />} />
              <Route path="users" element={<UserListPage />} />
              <Route path="news" element={<NewsManagementPage />} />
              <Route path="categories" element={<CategoryManagementPage />} />
              <Route path="review/:id" element={<ReviewPage />} />
            </Route>

            {/* Halaman Tidak Ditemukan */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
