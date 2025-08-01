// FILE: src/pages/user/UserProfilePage.js
// DESKRIPSI: Diperbarui untuk menampilkan semua detail data diri pengguna.

import React, { useState } from 'react';
import { updateUserProfile } from '../../services/firebaseService';
import { Edit, Save } from 'lucide-react';

const UserProfilePage = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user || {});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    try {
      // Data yang diupdate tidak termasuk email, password, role
      const { uid, email, role, ...profileData } = formData;
      await updateUserProfile(user.uid, profileData);
      setSuccess('Data diri berhasil diperbarui!');
      setIsEditing(false);
    } catch (error) {
      console.error("Gagal memperbarui profil:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label, name, required = false, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input 
        type={type} 
        name={name} 
        value={formData[name] || ''} 
        onChange={handleChange}
        required={required}
        disabled={!isEditing}
        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100"
      />
    </div>
  );

  const renderSelect = (label, name) => (
     <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <select 
            name={name} 
            value={formData[name] || 'Belum Menikah'} 
            onChange={handleChange} 
            disabled={!isEditing}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100"
        >
            <option>Belum Menikah</option>
            <option>Menikah</option>
            <option>Lainnya</option>
        </select>
    </div>
  )

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Data Diri Pengguna</h1>
          <p className="mt-1 text-gray-600">Lihat dan perbarui informasi pribadi Anda.</p>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="flex items-center bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-md">
            <Edit size={16} className="mr-2" />
            Edit Data
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        {success && <p className="text-green-600 bg-green-100 p-3 rounded-md text-center font-semibold mb-6">{success}</p>}
        <form onSubmit={handleSubmit}>
          {/* PERUBAHAN: Menampilkan semua field data diri */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderField('Nama Lengkap', 'nama', true)}
                {renderField('Email', 'email', true)}
                {renderField('NIK/KTP', 'nik', true)}
                {renderField('No. HP', 'nomerHp', true)}
                {renderField('Tempat Lahir', 'tempatLahir')}
                {renderField('Tanggal Lahir', 'tanggalLahir', false, 'date')}
                {renderField('Kota/Kabupaten', 'kota')}
                {renderField('Kode Pos', 'kodePos')}
                {renderField('Telp. Rumah', 'telpRumah')}
                {renderSelect('Status Perkawinan', 'statusPerkawinan')}
            </div>
            <div className="grid grid-cols-1 gap-6">
                {renderField('Alamat', 'alamat', true)}
                {renderField('Alamat KTP', 'alamatKtp', true)}
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderField('NPWP', 'npwp')}
                {renderField('Alamat NPWP', 'alamatNpwp')}
                {renderField('Telp. Kantor', 'telpKantor')}
                {renderField('No. Rekening', 'noRek')}
            </div>
          </div>

          {isEditing && (
            <div className="mt-8 pt-6 border-t flex justify-end gap-4">
              <button type="button" onClick={() => { setIsEditing(false); setFormData(user); }} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md">
                Batal
              </button>
              <button type="submit" disabled={loading} className="flex items-center bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-md">
                <Save size={16} className="mr-2" />
                {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UserProfilePage;
