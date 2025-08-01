// FILE: src/pages/admin/RunningProjectsPage.js
// DESKRIPSI: Dirombak dengan fitur untuk menampilkan dan mengedit penanggung jawab redaksi.

import React, { useState, useEffect } from 'react';
import { getAllProjects, updateProject, getAllUsers } from '../../services/firebaseService';
import { Edit, X, Save, Check, Link as LinkIcon } from 'lucide-react';

// Modal untuk mengedit dan mengonfirmasi progres proyek
const EditProjectModal = ({ project, onClose, onSave, users }) => {
  const [currentStatus, setCurrentStatus] = useState(project.currentOverallStatus || 'Penulisan');
  const [stages, setStages] = useState(project.stages || {});
  const [loading, setLoading] = useState(false);

  const editors = users.filter(u => u.role === 'redaksi');
  const allStages = ['Penulisan', 'Layout', 'Penyuntingan', 'Telaah', 'Proofreading', 'Quality Control', 'Revisi', 'Pengajuan Cetak', 'Proses Cetak', 'Selesai'];
  const editorialStages = ['Layout', 'Penyuntingan', 'Telaah', 'Quality Control', 'Revisi', 'Pengajuan Cetak', 'Proses Cetak', 'Selesai'];

  const handleStageChange = (e, stageName) => {
    const { name, value } = e.target; // name akan 'editorId' atau 'deadline'
    setStages(prev => ({ 
        ...prev, 
        [stageName]: { ...prev[stageName], [name]: value } 
    }));
  };

  const handleApprove = (stageName) => {
    const currentIndex = allStages.indexOf(stageName);
    const nextStage = allStages[currentIndex + 1] || 'Selesai';
    
    setCurrentStatus(nextStage);
    setStages(prev => ({
      ...prev,
      [stageName]: { ...prev[stageName], status: 'Disetujui' }
    }));
    
    alert(`Progres "${stageName}" disetujui. Proyek berlanjut ke tahap "${nextStage}".`);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProject(project.id, { currentOverallStatus: currentStatus, stages });
      onSave();
    } catch (error) {
      console.error("Gagal menyimpan perubahan:", error);
      alert("Gagal menyimpan perubahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-gray-800">Edit & Konfirmasi Proyek</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">"{project.title}"</h3>
            <label className="block text-sm font-medium text-gray-700">Status Progres Keseluruhan</label>
            <select value={currentStatus} onChange={e => setCurrentStatus(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
              {allStages.map(step => <option key={step} value={step}>{step}</option>)}
            </select>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-800">Progres & Penyerahan</h3>
            <div className="mt-4 space-y-4">
              {allStages.map(stageName => {
                const stage = stages[stageName];
                if (!stage) return null;
                const isEditorialStage = editorialStages.includes(stageName);

                return (
                  <div key={stageName} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                      <span className="font-semibold text-gray-700">{stageName}</span>
                      <input type="date" value={stage.deadline || ''} name="deadline" onChange={e => handleStageChange(e, stageName)} className="mt-2 sm:mt-0 text-sm border-gray-300 rounded-md shadow-sm" />
                    </div>
                    
                    {/* PERUBAHAN: Menambahkan dropdown untuk memilih editor */}
                    {isEditorialStage && (
                        <div className="mt-3">
                            <label className="block text-xs font-medium text-gray-600">Penanggung Jawab</label>
                            <select name="editorId" value={stage.editorId || ''} onChange={e => handleStageChange(e, stageName)} className="mt-1 block w-full text-sm border-gray-300 rounded-md shadow-sm">
                                <option value="">-- Pilih Tim Redaksi --</option>
                                {editors.map(editor => <option key={editor.id} value={editor.id}>{editor.nama}</option>)}
                            </select>
                        </div>
                    )}

                    {stage.submissionLink && (
                      <div className="mt-3 pt-3 border-t flex justify-between items-center">
                        <a href={stage.submissionLink} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm text-blue-600 hover:underline">
                          <LinkIcon size={16} className="mr-2" />
                          Lihat Dokumen yang Diserahkan
                        </a>
                        {stage.status !== 'Disetujui' && (
                           <button onClick={() => handleApprove(stageName)} className="flex items-center bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-1 px-3 rounded-full">
                             <Check size={14} className="mr-1"/>
                             Setujui
                           </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 p-4 border-t flex justify-end gap-4">
          <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md">Batal</button>
          <button onClick={handleSave} disabled={loading} className="flex items-center bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-md">
            <Save size={16} className="mr-2" />
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>
    </div>
  );
};


const RunningProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]); // State untuk menyimpan daftar user
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // PERUBAHAN: Ambil data user juga
      const allProjects = await getAllProjects();
      const allUsers = await getAllUsers();
      setProjects(allProjects);
      setUsers(allUsers);
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditSave = () => {
    setEditingProject(null);
    fetchData();
  };

  return (
    <div>
      {editingProject && <EditProjectModal project={editingProject} onClose={() => setEditingProject(null)} onSave={handleEditSave} users={users} />}
      
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Daftar Proyek Berjalan</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-lg">
        {loading ? <p>Memuat...</p> : (
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Judul</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Penulis Utama</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status Keseluruhan</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {projects.map(p => (
                            <tr key={p.id}>
                                <td className="px-4 py-3 font-medium">{p.title}</td>
                                <td className="px-4 py-3">{p.authorName}</td>
                                <td className="px-4 py-3">{p.currentOverallStatus}</td>
                                <td className="px-4 py-3">
                                  <button onClick={() => setEditingProject(p)} className="text-amber-600 hover:text-amber-800 p-1 rounded-full hover:bg-amber-100">
                                    <Edit size={18} />
                                  </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
};

export default RunningProjectsPage;
