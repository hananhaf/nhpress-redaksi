// FILE: src/pages/admin/CategoryManagementPage.js (FILE BARU)
// DESKRIPSI: Halaman untuk admin menambah dan menghapus kategori naskah.

import React, { useState, useEffect } from 'react';
import { addCategory, getCategories, deleteCategory } from '../../services/firebaseService';
import { Plus, Trash2 } from 'lucide-react';

const CategoryManagementPage = () => {
  const [categoryName, setCategoryName] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      setError('Gagal memuat kategori.');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryName) {
      setError('Nama kategori tidak boleh kosong.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await addCategory(categoryName);
      setCategoryName('');
      fetchCategories(); // Muat ulang daftar kategori
    } catch (err) {
      setError('Gagal menambahkan kategori.');
    }
    setLoading(false);
  };

  const handleDelete = async (categoryId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
      try {
        await deleteCategory(categoryId);
        fetchCategories(); // Muat ulang daftar kategori
      } catch (err) {
        setError('Gagal menghapus kategori.');
      }
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manajemen Kategori Naskah</h1>
        <p className="mt-1 text-gray-600">Tambah atau hapus opsi kategori yang tersedia di formulir pengiriman naskah.</p>
      </div>

      {/* Form Input Kategori */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow">
            <label htmlFor="categoryName" className="sr-only">Nama Kategori</label>
            <input type="text" id="categoryName" value={categoryName} onChange={(e) => setCategoryName(e.target.value)}
                   placeholder="Masukkan nama kategori baru..."
                   className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
          </div>
          <button type="submit" disabled={loading} className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-md">
            <Plus size={16} className="mr-2" />
            {loading ? 'Menambahkan...' : 'Tambah Kategori'}
          </button>
        </form>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>

      {/* Daftar Kategori */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <h2 className="text-xl font-semibold text-gray-700 p-6 border-b">Daftar Kategori Saat Ini</h2>
        {loading && <p className="p-6">Memuat...</p>}
        <ul className="divide-y divide-gray-200">
          {categories.map(cat => (
            <li key={cat.id} className="px-6 py-4 flex justify-between items-center">
              <span className="font-medium text-gray-800">{cat.name}</span>
              <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50">
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
        {!loading && categories.length === 0 && <p className="p-6 text-gray-500">Belum ada kategori yang ditambahkan.</p>}
      </div>
    </div>
  );
};

export default CategoryManagementPage;
