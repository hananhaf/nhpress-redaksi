// FILE: src/pages/admin/ReviewPage.js
// DESKRIPSI: Diperbarui dengan daftar status progres yang lebih lengkap.

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getManuscriptById, updateManuscriptStatus } from '../../services/firebaseService';
import { Save } from 'lucide-react';

const ReviewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [manuscript, setManuscript] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');

    // PERUBAHAN: Daftar status progres diperbarui sesuai permintaan
    const statusOptions = [
        'Pengajuan',
        'Telaah',
        'Diterima (Penulis Akan Dihubungi Tim Redaksi)',
        'Ditolak',
        'Diterima Perlu Revisi (Penulis Akan Dihubungi Tim Redaksi)',
        'Revisi',
        'Layout',
        'Penyuntingan',
        'Proofreading',
        'Pengajuan Cetak',
        'Proses Cetak',
        'Selesai'
    ];

    useEffect(() => {
        const fetchManuscript = async () => {
            try {
                const data = await getManuscriptById(id);
                setManuscript(data);
                setSelectedStatus(data.status || 'Pengajuan');
            } catch (error) {
                console.error("Gagal mengambil detail naskah:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchManuscript();
    }, [id]);

    const handleStatusUpdate = async () => {
        setUpdating(true);
        try {
            await updateManuscriptStatus(id, selectedStatus);
            setManuscript(prev => ({...prev, status: selectedStatus}));
            alert('Status berhasil diperbarui!');
        } catch(error) {
            console.error("Gagal mengubah status:", error);
            alert('Gagal mengubah status.');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <p className="text-center py-12">Memuat detail naskah...</p>;
    if (!manuscript) return <p className="text-center py-12">Naskah tidak ditemukan.</p>;

    const renderArrayData = (data) => {
        if (Array.isArray(data) && data.length > 0) {
            return data.join(', ');
        }
        return data || '-';
    };

    return (
        <div className="bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold text-gray-800">Review Naskah</h1>
                <p className="text-lg text-gray-600 mt-1">"{manuscript.judul}"</p>
                <hr className="my-6" />

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        <div><span className="font-semibold text-gray-600">Penulis Utama:</span><p className="text-gray-800">{manuscript.namaPengarang}</p></div>
                        <div><span className="font-semibold text-gray-600">Penulis Tambahan:</span><p className="text-gray-800">{manuscript.tambahPengarang || '-'}</p></div>
                        <div><span className="font-semibold text-gray-600">Kategori:</span><p className="text-gray-800">{manuscript.kategori}</p></div>
                        <div><span className="font-semibold text-gray-600">Tujuan Penerbit (Imprint):</span><p className="text-gray-800">{renderArrayData(manuscript.tujuanPenerbit)}</p></div>
                        <div><span className="font-semibold text-gray-600">Tanggal Kirim:</span><p className="text-gray-800">{new Date(manuscript.submissionDate).toLocaleString('id-ID')}</p></div>
                        <div><span className="font-semibold text-gray-600">Status Saat Ini:</span><p className="text-gray-800 font-bold">{manuscript.status}</p></div>
                        <div><span className="font-semibold text-gray-600">Segment Pembaca:</span><p className="text-gray-800">{renderArrayData(manuscript.segmentPembaca)}</p></div>
                        <div><span className="font-semibold text-gray-600">Keyword:</span><p className="text-gray-800">{manuscript.keyword || '-'}</p></div>
                    </div>
                     <div>
                        <span className="font-semibold text-gray-600">Link Naskah:</span>
                        <a href={manuscript.urlNaskah} target="_blank" rel="noopener noreferrer" className="block text-amber-600 hover:underline truncate">
                            Buka Naskah di Google Drive/Dropbox
                        </a>
                    </div>
                </div>

                <div className="mt-8 space-y-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Sinopsis</h2>
                        <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-md">{manuscript.sinopsis}</p>
                    </div>
                     <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Selling Point</h2>
                        <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-md">{manuscript.sellingPoint || 'Tidak ada.'}</p>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Status (Update oleh Admin)</h2>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <select 
                            value={selectedStatus} 
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="flex-grow mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                        >
                            {statusOptions.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                        <button 
                            onClick={handleStatusUpdate} 
                            className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-md transition-colors"
                            disabled={updating}
                        >
                           <Save size={16} className="mr-2" />
                           {updating ? 'Menyimpan...' : 'Simpan Status'}
                        </button>
                    </div>
                     <button 
                        onClick={() => navigate('/admin/dashboard')} 
                        className="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md transition-colors w-full sm:w-auto">
                        Kembali ke Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReviewPage;
