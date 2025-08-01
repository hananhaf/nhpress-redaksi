// FILE: src/pages/admin/AdminDashboard.js
// DESKRIPSI: Diperbarui untuk menampilkan status progres naskah yang lebih detail.

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getManuscripts } from '../../services/firebaseService';
import { FileArchive } from 'lucide-react';

const AdminDashboard = ({ user }) => {
  const [manuscripts, setManuscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchManuscripts = async () => {
      if (!user) return;
      try {
        const data = await getManuscripts(user);
        const sortedData = data.sort((a, b) => b.submissionDate - a.submissionDate);
        setManuscripts(sortedData);
      } catch (error) {
        console.error("Gagal memuat naskah:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchManuscripts();
  }, [user]);

  // PERUBAHAN: Menambahkan lebih banyak status progres dengan warna yang berbeda
  const getStatusClass = (status) => {
    switch (status) {
      case 'Diterima':
        return 'bg-green-100 text-green-800';
      case 'Ditolak':
        return 'bg-red-100 text-red-800';
      case 'Revisi':
        return 'bg-orange-100 text-orange-800';
      case 'Layout':
        return 'bg-blue-100 text-blue-800';
      case 'Penyuntingan':
        return 'bg-purple-100 text-purple-800';
      case 'Quality Control':
        return 'bg-teal-100 text-teal-800';
      case 'Selesai':
        return 'bg-gray-100 text-gray-800';
      default: // Sedang Direview
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div>
      {/* Header Dasbor */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Review Naskah</h1>
        <p className="mt-1 text-gray-600">
          Selamat datang, <span className="font-semibold">{user?.nama}</span>. Review naskah yang masuk di bawah ini.
        </p>
      </div>

      {/* Konten Utama */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-gray-500">Memuat data naskah...</p>
        ) : manuscripts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Judul Naskah</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Penulis</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Kirim</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status Progres</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {manuscripts.map(ms => (
                  <tr key={ms.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{ms.judul}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{ms.authorName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{new Date(ms.submissionDate).toLocaleDateString('id-ID')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(ms.status)}`}>
                        {ms.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        onClick={() => navigate(`/admin/review/${ms.id}`)} 
                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center p-12">
            <FileArchive size={48} className="mx-auto text-gray-300" />
            <h3 className="mt-4 text-lg font-medium text-gray-800">Belum Ada Naskah Masuk</h3>
            <p className="mt-1 text-sm text-gray-500">Saat ada penulis yang mengirim naskah, datanya akan muncul di sini.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
