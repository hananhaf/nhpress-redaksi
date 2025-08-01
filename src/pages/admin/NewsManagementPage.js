// FILE: src/pages/admin/NewsManagementPage.js
// DESKRIPSI: Halaman untuk admin menambah dan menghapus berita, termasuk unggah gambar.

import React, { useState, useEffect } from 'react';
import { addNews, getNews, deleteNews, uploadNewsImage } from '../../services/firebaseService';
import { Plus, Trash2 } from 'lucide-react';

const NewsManagementPage = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const news = await getNews();
      setNewsList(news);
    } catch (err) {
      setError('Gagal memuat berita.');
    }
    setLoading(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi ukuran file (maks 500KB)
      if (file.size > 500 * 1024) {
        setError('Ukuran gambar maksimal adalah 500KB.');
        setImageFile(null);
        e.target.value = null; // Reset input file
      } else {
        setError('');
        setImageFile(file);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content || !imageFile) {
      setError('Judul, Konten, dan Gambar tidak boleh kosong.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // 1. Unggah gambar ke Storage
      const imageUrl = await uploadNewsImage(imageFile);
      
      // 2. Simpan data berita (termasuk URL gambar) ke Firestore
      await addNews({ title, content, tags, imageUrl });

      // Reset form
      setTitle('');
      setContent('');
      setTags('');
      setImageFile(null);
      document.getElementById('image-upload').value = null; // Reset input file
      
      fetchNews(); // Muat ulang daftar berita
    } catch (err) {
      console.error(err);
      setError('Gagal menambahkan berita. Pastikan Anda login sebagai admin.');
    }
    setLoading(false);
  };

  const handleDelete = async (newsId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus berita ini?')) {
      try {
        await deleteNews(newsId);
        fetchNews(); // Muat ulang daftar berita
      } catch (err) {
        setError('Gagal menghapus berita.');
      }
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manajemen Berita</h1>
        <p className="mt-1 text-gray-600">Tambah atau hapus informasi terbaru untuk ditampilkan di beranda.</p>
      </div>

      {/* Form Input Berita */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-700">Input Berita Baru</h2>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Judul Berita</label>
            <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)}
                   className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700">Konten Singkat</label>
            <textarea id="content" rows="3" value={content} onChange={(e) => setContent(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags (Contoh: #parenting)</label>
            <input type="text" id="tags" value={tags} onChange={(e) => setTags(e.target.value)}
                   className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700">Gambar Berita</label>
            <div className="mt-1 flex items-center space-x-4">
                <input type="file" id="image-upload" onChange={handleImageChange} accept="image/*"
                       className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
            </div>
            <p className="mt-1 text-xs text-gray-500">Maks. ukuran file: 500KB</p>
          </div>
          
          <button type="submit" disabled={loading} className="inline-flex items-center bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-md">
            <Plus size={16} className="mr-2" />
            {loading ? 'Menambahkan...' : 'Tambah Berita'}
          </button>
        </form>
      </div>

      {/* Daftar Berita */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-700">Daftar Berita Terpublikasi</h2>
        {loading && <p>Memuat...</p>}
        {newsList.map(news => (
          <div key={news.id} className="bg-white rounded-xl shadow-lg p-4 flex justify-between items-center">
            <div className="flex items-center space-x-4">
                <img src={news.imageUrl || `https://placehold.co/64x64/f59e0b/ffffff?text=N`} alt={news.title} className="h-16 w-16 object-cover rounded-md" />
                <div>
                    <h3 className="font-semibold text-gray-800">{news.title}</h3>
                    <p className="text-sm text-gray-600">{news.content}</p>
                </div>
            </div>
            <button onClick={() => handleDelete(news.id)} className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {!loading && newsList.length === 0 && <p className="text-gray-500">Belum ada berita yang ditambahkan.</p>}
      </div>
    </div>
  );
};

export default NewsManagementPage;
