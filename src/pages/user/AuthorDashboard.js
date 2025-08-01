// FILE: src/pages/user/AuthorDashboard.js (FILE BARU)
// DESKRIPSI: Dasbor khusus untuk penulis internal melihat progres proyek.

import React, { useState, useEffect } from 'react';
import { getProjectsForAuthor } from '../../services/firebaseService';
import { Clock, CheckCircle, FileText } from 'lucide-react';

const AuthorDashboard = ({ user }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!user) return;
      try {
        const data = await getProjectsForAuthor(user.uid);
        setProjects(data);
      } catch (error) {
        console.error("Gagal memuat proyek:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [user]);

  const progressSteps = [
    'Penulisan', 'Layout', 'Penyuntingan', 'Telaah', 'Proofreading',
    'Quality Control', 'Revisi', 'Pengajuan Cetak', 'Proses Cetak', 'Selesai'
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Progres Penulisan</h1>
        <p className="mt-1 text-gray-600">Pantau progres proyek naskah yang ditugaskan kepada Anda.</p>
      </div>

      {loading ? (
        <p className="text-center p-8 text-gray-500">Memuat proyek...</p>
      ) : projects.length > 0 ? (
        <div className="space-y-6">
          {projects.map(project => (
            <div key={project.id} className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-bold text-gray-800">{project.title}</h2>
              <p className="text-sm text-gray-500">SPP: {project.sppNumber || 'N/A'}</p>
              
              <div className="mt-4 space-y-3">
                {progressSteps.map(step => (
                  <div key={step} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <div className="flex items-center">
                      {project.currentStatus === step ? (
                        <Clock className="h-5 w-5 text-amber-500 mr-2" />
                      ) : (
                        <CheckCircle className={`h-5 w-5 ${progressSteps.indexOf(project.currentStatus) > progressSteps.indexOf(step) ? 'text-green-500' : 'text-gray-300'} mr-2`} />
                      )}
                      <span className={`font-medium ${project.currentStatus === step ? 'text-amber-600' : 'text-gray-700'}`}>{step}</span>
                    </div>
                    <span className="text-sm text-gray-500">{project.deadlines?.[step] || '-'}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg">
            <FileText size={48} className="mx-auto text-gray-300" />
            <h3 className="mt-4 text-lg font-medium text-gray-800">Belum Ada Proyek</h3>
            <p className="mt-1 text-sm text-gray-500">Saat admin memberikan proyek baru, datanya akan muncul di sini.</p>
        </div>
      )}
    </div>
  );
};

export default AuthorDashboard;
