// FILE: src/pages/user/EditorialDashboard.js
// DESKRIPSI: Dasbor untuk tim redaksi memantau dan menyerahkan tugas.

import React, { useState, useEffect } from 'react';
import { getProjectsForEditor, submitStageLink } from '../../services/firebaseService';
import { ClipboardList, Send, Lock } from 'lucide-react';

const EditorialDashboard = ({ user }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [linkInputs, setLinkInputs] = useState({});

  const fetchTasks = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getProjectsForEditor(user.uid);
      setTasks(data);
    } catch (error) { 
      console.error("Gagal memuat tugas:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchTasks(); 
  }, [user]);

  const handleLinkInputChange = (projectId, stageName, value) => {
    setLinkInputs(prev => ({ ...prev, [`${projectId}-${stageName}`]: value }));
  };

  const handleLinkSubmit = async (projectId, stageName) => {
    const link = linkInputs[`${projectId}-${stageName}`];
    if (!link || !link.includes('drive.google.com')) {
      alert('Mohon masukkan link Google Drive yang valid.');
      return;
    }
    try {
      await submitStageLink(projectId, stageName, link);
      alert('Link berhasil diserahkan!');
      fetchTasks();
    } catch (error) {
      alert('Gagal menyerahkan link.');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Progres Pekerjaan Redaksi</h1>
      {loading ? <p>Memuat tugas...</p> : tasks.length > 0 ? (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium uppercase">Judul Naskah</th>
                  <th className="px-6 py-4 text-left text-xs font-medium uppercase">Jenis Pekerjaan</th>
                  <th className="px-6 py-4 text-left text-xs font-medium uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium uppercase">Deadline</th>
                  <th className="px-6 py-4 text-left text-xs font-medium uppercase">Penyerahan Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tasks.map(task => {
                  const isPenulisanApproved = task.fullStagesData?.['Penulisan']?.status === 'Disetujui';
                  return (
                    <tr key={`${task.projectId}-${task.stageName}`}>
                      <td className="px-6 py-4 font-medium">{task.projectTitle}</td>
                      <td className="px-6 py-4">{task.stageName}</td>
                      <td className="px-6 py-4">{task.status}</td>
                      <td className="px-6 py-4">{task.deadline || '-'}</td>
                      <td className="px-6 py-4">
                        {isPenulisanApproved ? (
                          task.submissionLink ? (
                            <a href={task.submissionLink} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-green-600 hover:underline">Link Telah Diserahkan</a>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input type="url" placeholder="Link Google Drive..." value={linkInputs[`${task.projectId}-${task.stageName}`] || ''} onChange={(e) => handleLinkInputChange(task.projectId, task.stageName, e.target.value)} className="w-full min-w-[200px] px-2 py-1 text-sm border rounded-md"/>
                              <button onClick={() => handleLinkSubmit(task.projectId, task.stageName)} className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md"><Send size={16} /></button>
                            </div>
                          )
                        ) : (
                          <div className="flex items-center space-x-2 text-xs text-gray-500 italic">
                            <Lock size={14} />
                            <span>Menunggu tahap "Penulisan" disetujui.</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg"><ClipboardList size={48} className="mx-auto text-gray-300" /><h3 className="mt-4 text-lg">Belum Ada Tugas</h3><p className="mt-1 text-sm text-gray-500">Tugas baru akan muncul di sini.</p></div>
      )}
    </div>
  );
};

export default EditorialDashboard;
