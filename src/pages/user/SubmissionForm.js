// FILE: src/pages/user/SubmissionForm.js
// DESKRIPSI: Diperbarui untuk mengambil daftar kategori secara dinamis dari Firestore.

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitManuscript, getCategories } from '../../services/firebaseService';
import { BookText, Target, User, Users2, Send } from 'lucide-react';

const FormSection = ({ icon, title, children }) => {
  const IconComponent = icon;
  return (
    <div className="p-6 border border-gray-200 rounded-lg">
      <div className="flex items-center mb-4">
        <IconComponent className="h-6 w-6 text-amber-600 mr-3" />
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );
};

const SubmissionForm = ({ user }) => {
  const imprints = ["eNHa Press (Buku Ajar)", "Hidayah Press (Buku Referensi)", "Izzah Press (Buku Anak)"];
  const segments = ["Semua", "Dewasa", "Orang Tua", "Remaja", "Anak - Anak"];
  
  // PERUBAHAN: State untuk menyimpan kategori dari database
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    tujuanPenerbit: '', 
    kategori: '',
    judul: '',
    sinopsis: '',
    urlNaskah: '',
    namaPengarang: user?.nama || '',
    tambahPengarang: '',
    segmentPembaca: [],
    sellingPoint: '',
    keyword: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // PERUBAHAN: Ambil data kategori saat komponen dimuat
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch (err) {
        console.error("Gagal memuat kategori:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e, field) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      const currentValues = prev[field];
      if (checked) {
        return { ...prev, [field]: [...currentValues, value] };
      } else {
        return { ...prev, [field]: currentValues.filter(item => item !== value) };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!formData.tujuanPenerbit) { return setError('Pilih satu Tujuan Penerbit.'); }
    if (!formData.kategori) { return setError('Pilih kategori naskah.'); }
    if (!formData.urlNaskah.includes('drive.google.com') && !formData.urlNaskah.includes('dropbox.com')) {
      return setError('Mohon masukkan link URL Naskah yang valid dari Google Drive atau Dropbox.');
    }
    setLoading(true);
    try {
      await submitManuscript(formData, user);
      setSuccess('Naskah berhasil dikirim! Anda akan diarahkan ke dashboard.');
      setTimeout(() => navigate('/dashboard/main'), 2000);
    } catch (err) {
      setError("Gagal mengirim naskah: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800">Kirim Naskah</h1>
            <p className="mt-2 text-gray-600">Lengkapi formulir di bawah ini untuk mengirimkan karya terbaik Anda.</p>
        </div>
        <hr className="my-8" />
        {error && <p className="text-red-600 bg-red-100 p-3 rounded-md text-center text-sm mb-6">{error}</p>}
        {success && <p className="text-green-600 bg-green-100 p-3 rounded-md text-center font-semibold mb-6">{success}</p>}
        <form onSubmit={handleSubmit} className="space-y-8">
          <FormSection icon={Target} title="Tujuan & Kategori">
            <div>
              <label className="block text-sm font-medium text-gray-700">Tujuan Penerbit *</label>
              <div className="space-y-2 mt-2">
                {imprints.map(imprint => (
                  <label key={imprint} className="flex items-center">
                    <input type="radio" name="tujuanPenerbit" value={imprint} checked={formData.tujuanPenerbit === imprint} onChange={handleChange}
                           className="h-4 w-4 text-amber-600 border-gray-300 focus:ring-amber-500" />
                    <span className="ml-3 text-sm text-gray-800">{imprint}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="kategori" className="block text-sm font-medium text-gray-700">Kategori *</label>
              <select id="kategori" name="kategori" value={formData.kategori} onChange={handleChange} required
                      className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm">
                <option value="">Pilih Kategori</option>
                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
          </FormSection>
          {/* ... sisa form section lainnya tetap sama ... */}
           <FormSection icon={BookText} title="Detail Naskah">
            <div>
              <label htmlFor="judul" className="block text-sm font-medium text-gray-700">Judul *</label>
              <input type="text" id="judul" name="judul" value={formData.judul} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="sinopsis" className="block text-sm font-medium text-gray-700">Sinopsis *</label>
              <textarea id="sinopsis" name="sinopsis" rows="4" value={formData.sinopsis} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="urlNaskah" className="block text-sm font-medium text-gray-700">Url File Naskah *</label>
              <p className="text-xs text-gray-500">Link dari GDrive/DropBox. Pastikan akses "Anyone with the link can view".</p>
              <input type="url" id="urlNaskah" name="urlNaskah" value={formData.urlNaskah} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
              <p className="text-xs text-red-500 mt-1">** Format file PDF (bukan DOC), tidak di-ZIP/RAR, dan tidak berpassword.</p>
            </div>
          </FormSection>
          <FormSection icon={User} title="Informasi Pengarang">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="namaPengarang" className="block text-sm font-medium text-gray-700">Nama Pengarang *</label>
                <input type="text" id="namaPengarang" name="namaPengarang" value={formData.namaPengarang} onChange={handleChange} required disabled className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
              </div>
              <div>
                <label htmlFor="tambahPengarang" className="block text-sm font-medium text-gray-700">Tambah Pengarang (Jika ada)</label>
                <input type="text" id="tambahPengarang" name="tambahPengarang" value={formData.tambahPengarang} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
              </div>
            </div>
          </FormSection>
          <FormSection icon={Users2} title="Target Pembaca & Pemasaran">
            <div>
              <label className="block text-sm font-medium text-gray-700">Segment Pembaca *</label>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {segments.map(segment => (
                  <label key={segment} className="flex items-center">
                    <input type="checkbox" name="segmentPembaca" value={segment} onChange={(e) => handleCheckboxChange(e, 'segmentPembaca')}
                           className="h-4 w-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500" />
                    <span className="ml-3 text-sm text-gray-800">{segment}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="sellingPoint" className="block text-sm font-medium text-gray-700">Selling Point</label>
              <textarea id="sellingPoint" name="sellingPoint" rows="3" value={formData.sellingPoint} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="keyword" className="block text-sm font-medium text-gray-700">Keyword</label>
              <input type="text" id="keyword" name="keyword" value={formData.keyword} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
            </div>
          </FormSection>
          <div className="text-right pt-4">
            <button type="submit" disabled={loading} className="inline-flex items-center bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-lg border border-transparent shadow-sm">
              <Send size={18} className="mr-2"/>
              {loading ? 'Mengirim...' : 'Submit Naskah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmissionForm;
