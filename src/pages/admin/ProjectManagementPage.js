// FILE: src/pages/admin/ProjectManagementPage.js
// DESKRIPSI: Halaman untuk admin membuat proyek terintegrasi untuk penulis dan redaksi.

import React, { useState, useEffect } from 'react';
import { createIntegratedProject, getAllUsers } from '../../services/firebaseService';
import { Plus } from 'lucide-react';

const ProjectManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Definisikan semua tahapan sesuai peran
  const authorStages = ['Penulisan', 'Proofreading'];
  const editorialStages = ['Layout', 'Penyuntingan', 'Telaah', 'Quality Control', 'Revisi', 'Pengajuan Cetak', 'Proses Cetak', 'Selesai'];

  // Fungsi untuk membuat state awal yang dinamis
  const createInitialState = () => {
    const initialState = {
      title: '',
      sppNumber: '',
      authorId: '', // Penulis utama
      stages: {}
    };
    
    // Inisialisasi state untuk setiap tahapan
    [...authorStages, ...editorialStages].forEach(stage => {
      initialState.stages[stage] = { 
          editorId: '', // Hanya untuk tugas redaksi
          deadline: '', 
          status: 'Dalam Antrean', 
          submissionLink: '' 
      };
    });
    return initialState;
  };

  const [projectData, setProjectData] = useState(createInitialState());

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const allUsers = await getAllUsers();
        setUsers(allUsers);
      } catch (error) {
        console.error("Gagal memuat data pengguna:", error);
      }
    };
    fetchUsers();
  }, []);

  const authors = users.filter(u => u.role === 'penulis');
  const editors = users.filter(u => u.role === 'redaksi');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProjectData(prev => ({ ...prev, [name]: value }));
  };

  const handleStageChange = (e, stageName) => {
    const { name, value } = e.target; // name akan 'editorId' atau 'deadline'
    setProjectData(prev => ({
      ...prev,
      stages: {
        ...prev.stages,
        [stageName]: { ...prev.stages[stageName], [name]: value }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const author = authors.find(a => a.id === projectData.authorId);
      if (!author) {
        alert("Penulis utama harus dipilih.");
        setLoading(false);
        return;
      }
      
      const finalProjectData = {
        ...projectData,
        authorName: author.nama // Simpan nama penulis utama untuk referensi
      };

      await createIntegratedProject(finalProjectData);
      alert('Proyek baru berhasil dibuat!');
      setProjectData(createInitialState()); // Reset form ke kondisi awal
    } catch (error) {
      console.error("Gagal membuat proyek:", error);
      alert("Gagal membuat proyek. Periksa konsol untuk detail.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Manajemen Proyek</h1>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg space-y-8">
        {/* Informasi Dasar Proyek */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-xl font-semibold text-gray-900">1. Informasi Dasar Proyek</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Judul Naskah</label>
              <input type="text" name="title" value={projectData.title} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Nomor SPP</label>
              <input type="text" name="sppNumber" value={projectData.sppNumber} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Pilih Penulis Utama</label>
              <select name="authorId" value={projectData.authorId} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                <option value="">-- Pilih Penulis --</option>
                {authors.map(author => <option key={author.id} value={author.id}>{author.nama}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Tugas Penulis */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-xl font-semibold text-gray-900">2. Tugas Penulis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            {authorStages.map(stage => (
              <div key={stage}>
                <label className="block text-sm font-medium text-gray-700">{stage} - Deadline</label>
                <input type="date" name="deadline" value={projectData.stages[stage].deadline} onChange={e => handleStageChange(e, stage)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
              </div>
            ))}
          </div>
        </div>

        {/* Tugas Tim Redaksi */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900">3. Tugas Tim Redaksi</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {editorialStages.map(stage => (
              <div key={stage} className="p-4 bg-gray-50 rounded-lg border">
                <h3 className="font-semibold text-gray-800">{stage}</h3>
                <div className="mt-2">
                  <label className="block text-xs font-medium text-gray-600">Pilih Editor</label>
                  <select name="editorId" value={projectData.stages[stage].editorId} onChange={e => handleStageChange(e, stage)} className="mt-1 block w-full text-sm border-gray-300 rounded-md shadow-sm">
                    <option value="">-- Pilih Tim Redaksi --</option>
                    {editors.map(editor => <option key={editor.id} value={editor.id}>{editor.nama}</option>)}
                  </select>
                </div>
                <div className="mt-2">
                  <label className="block text-xs font-medium text-gray-600">Deadline</label>
                  <input type="date" name="deadline" value={projectData.stages[stage].deadline} onChange={e => handleStageChange(e, stage)} className="mt-1 block w-full text-sm border-gray-300 rounded-md shadow-sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-gray-200">
          <button type="submit" disabled={loading} className="inline-flex items-center bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-lg shadow-sm">
            <Plus size={18} className="mr-2"/>
            {loading ? 'Menyimpan...' : 'Buat Proyek Baru'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectManagementPage;
