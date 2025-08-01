// FILE: src/pages/user/UserDashboard.js
// DESKRIPSI: Diperbarui dengan desain modal detail naskah yang lebih modern.

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getManuscripts } from '../../services/firebaseService';
// PERUBAHAN: Impor lebih banyak ikon
import { BookPlus, FileText, X, Activity, List, Target, Users2, User, Tag, AlignLeft, Lightbulb } from 'lucide-react';

// Komponen Modal Baru untuk Detail Naskah (Diperbarui)
const ManuscriptDetailModal = ({ manuscript, onClose }) => {
    if (!manuscript) return null;

    const renderArrayData = (data) => {
        if (Array.isArray(data) && data.length > 0) {
            return data.join(', ');
        }
        return data || '-';
    };

    // Helper untuk menampilkan setiap item detail dengan ikon
    const DetailItem = ({ icon, label, children }) => {
        const IconComponent = icon;
        return (
            <div>
                <dt className="flex items-center text-sm font-medium text-gray-500">
                    <IconComponent className="h-5 w-5 text-gray-400 mr-2" />
                    <span>{label}</span>
                </dt>
                <dd className="mt-1 text-base font-semibold text-gray-900">{children}</dd>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center z-10">
                    <h2 className="text-2xl font-bold text-gray-800">Detail Naskah</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">"{manuscript.judul}"</h3>
                    
                    {/* Grid untuk detail utama */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 border-b pb-6">
                        <DetailItem icon={Activity} label="Status Progres">{manuscript.status}</DetailItem>
                        <DetailItem icon={List} label="Kategori">{manuscript.kategori}</DetailItem>
                        <DetailItem icon={Target} label="Tujuan Penerbit">{renderArrayData(manuscript.tujuanPenerbit)}</DetailItem>
                        <DetailItem icon={Users2} label="Segment Pembaca">{renderArrayData(manuscript.segmentPembaca)}</DetailItem>
                        <DetailItem icon={User} label="Pengarang Tambahan">{manuscript.tambahPengarang || '-'}</DetailItem>
                        <DetailItem icon={Tag} label="Keyword">{manuscript.keyword || '-'}</DetailItem>
                    </dl>

                    {/* Seksi untuk Sinopsis dan Selling Point */}
                    <div className="mt-6 space-y-6">
                        <div>
                            <h4 className="flex items-center text-lg font-semibold text-gray-800 mb-2">
                                <AlignLeft className="h-5 w-5 text-gray-400 mr-2" />
                                Sinopsis
                            </h4>
                            <p className="text-gray-700 bg-gray-50 p-4 rounded-md leading-relaxed">{manuscript.sinopsis}</p>
                        </div>
                        <div>
                            <h4 className="flex items-center text-lg font-semibold text-gray-800 mb-2">
                                <Lightbulb className="h-5 w-5 text-gray-400 mr-2" />
                                Selling Point
                            </h4>
                            <p className="text-gray-700 bg-gray-50 p-4 rounded-md leading-relaxed">{manuscript.sellingPoint || '-'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const UserDashboard = ({ user }) => {
  const [manuscripts, setManuscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedManuscript, setSelectedManuscript] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchManuscripts = async () => {
      if (!user) return;
      try {
        const data = await getManuscripts(user);
        const sortedData = data.sort((a, b) => b.submissionDate - a.submissionDate);
        setManuscripts(sortedData);
      } catch (error) { console.error("Gagal memuat naskah:", error); } 
      finally { setLoading(false); }
    };
    fetchManuscripts();
  }, [user]);

  const handleRowClick = (manuscript) => {
    setSelectedManuscript(manuscript);
    setIsModalOpen(true);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Diterima': return 'bg-green-100 text-green-800';
      case 'Ditolak': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <>
      {isModalOpen && <ManuscriptDetailModal manuscript={selectedManuscript} onClose={() => setIsModalOpen(false)} />}
      
      <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Riwayat Naskah</h1>
            <p className="mt-1 text-gray-600">Selamat datang, <span className="font-semibold">{user?.nama}</span>.</p>
          </div>
          <Link to="/submit" className="mt-4 sm:mt-0 flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-full font-semibold transition-colors shadow-md">
            <BookPlus size={20} className="mr-2" />
            Kirim Naskah Baru
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading ? (
            <p className="p-8 text-center text-gray-500">Memuat data naskah...</p>
          ) : manuscripts.length > 0 ? (
            <>
              {/* Tampilan Kartu untuk Mobile */}
              <div className="md:hidden">
                <div className="px-4 py-3 bg-gray-50 font-bold text-gray-600">Riwayat Naskah Anda</div>
                <ul className="divide-y divide-gray-200">
                  {manuscripts.map(ms => (
                    <li key={ms.id} className="p-4 hover:bg-gray-50" onClick={() => handleRowClick(ms)}>
                      <div className="flex justify-between items-center">
                        <p className="font-bold text-gray-800 truncate">{ms.judul}</p>
                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusClass(ms.status)}`}>{ms.status}</span>
                      </div>
                      <div className="mt-2 text-sm text-gray-500 space-y-1">
                        <p><strong>Kategori:</strong> {ms.kategori}</p>
                        <p><strong>Tanggal Kirim:</strong> {new Date(ms.submissionDate).toLocaleDateString('id-ID')}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tampilan Tabel untuk Desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Judul Naskah</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Kategori</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Tujuan Penerbit</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Tanggal Kirim</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {manuscripts.map(ms => (
                      <tr key={ms.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleRowClick(ms)}>
                        <td className="px-6 py-4"><div className="font-medium text-gray-900">{ms.judul}</div></td>
                        <td className="px-6 py-4"><div className="text-gray-600">{ms.kategori}</div></td>
                        <td className="px-6 py-4"><div className="text-gray-600">{Array.isArray(ms.tujuanPenerbit) ? ms.tujuanPenerbit.join(', ') : ms.tujuanPenerbit}</div></td>
                        <td className="px-6 py-4"><div className="text-gray-600">{new Date(ms.submissionDate).toLocaleDateString('id-ID')}</div></td>
                        <td className="px-6 py-4"><span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusClass(ms.status)}`}>{ms.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center p-12">
              <FileText size={48} className="mx-auto text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-800">Anda Belum Mengirimkan Naskah</h3>
              <p className="mt-1 text-sm text-gray-500">Klik tombol "Kirim Naskah Baru" untuk memulai.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserDashboard;
