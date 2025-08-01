// FILE: src/pages/LoginPage.js
// DESKRIPSI: Diperbarui dengan fitur "Lupa Password?".

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, getUserProfile, sendPasswordReset } from '../services/firebaseService';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(''); // State untuk pesan sukses
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      const userProfile = await getUserProfile(user.uid);
      if (userProfile.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError("Gagal login: Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setSuccess('');
    const userEmail = prompt("Silakan masukkan alamat email Anda untuk reset password:");
    if (userEmail) {
      try {
        await sendPasswordReset(userEmail);
        setSuccess(`Email reset password telah dikirim ke ${userEmail}. Silakan periksa kotak masuk Anda.`);
      } catch (error) {
        setError("Gagal mengirim email reset. Pastikan email yang Anda masukkan benar dan terdaftar.");
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Login Akun</h1>
            <p className="text-center text-gray-500 mb-6">Selamat datang kembali!</p>
            {error && <p className="text-red-600 bg-red-100 p-3 rounded-md text-center text-sm mb-4">{error}</p>}
            {success && <p className="text-green-600 bg-green-100 p-3 rounded-md text-center text-sm mb-4">{success}</p>}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-3 border border-gray-300 rounded-md mt-1" placeholder="contoh@email.com" />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full p-3 border border-gray-300 rounded-md mt-1" placeholder="******" />
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <input id="remember-me" name="remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                               className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded" />
                        <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">Ingat Saya</label>
                    </div>
                    <div className="text-sm">
                        <button type="button" onClick={handleForgotPassword} className="font-medium text-amber-600 hover:text-amber-500">
                            Lupa Password?
                        </button>
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 text-base rounded-md transition-colors">
                    {loading ? 'Memproses...' : 'Login'}
                </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-6">
                Belum punya akun? <Link to="/register" className="font-medium text-amber-600 hover:underline">Daftar di sini</Link>
            </p>
        </div>
    </div>
  );
};

export default LoginPage;
