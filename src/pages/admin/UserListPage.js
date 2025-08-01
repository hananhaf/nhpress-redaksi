// FILE: src/pages/admin/UserListPage.js
// DESKRIPSI: Diperbarui untuk menambahkan kolom kategori/peran pada tabel.

import React, { useState, useEffect } from 'react';
import { getAllUsers } from '../../services/firebaseService';
import { 
    UserCircle, X, User, Mail, Fingerprint, Phone, Home, MapPin, 
    Calendar, Briefcase, Hash, Banknote 
} from 'lucide-react';

// Komponen Modal untuk menampilkan detail pengguna
const UserDetailModal = ({ user, onClose }) => {
  if (!user) return null;

  const sections = {
    'Data Pribadi': [
      { label: 'Nama Lengkap', value: user.nama, icon: User },
      { label: 'NIK/KTP', value: user.nik, icon: Fingerprint },
      { label: 'Tempat Lahir', value: user.tempatLahir, icon: MapPin },
      { label: 'Tanggal Lahir', value: user.tanggalLahir, icon: Calendar },
      { label: 'Status Perkawinan', value: user.statusPerkawinan, icon: Briefcase },
    ],
    'Info Kontak': [
      { label: 'Email', value: user.email, icon: Mail },
      { label: 'No. HP', value: user.nomerHp, icon: Phone },
      { label: 'Telp. Rumah', value: user.telpRumah, icon: Phone },
      { label: 'Telp. Kantor', value: user.telpKantor, icon: Phone },
    ],
    'Alamat': [
      { label: 'Alamat Domisili', value: user.alamat, icon: Home },
      { label: 'Alamat KTP', value: user.alamatKtp, icon: Home },
      { label: 'Kota/Kabupaten', value: user.kota, icon: MapPin },
      { label: 'Kode Pos', value: user.kodePos, icon: MapPin },
    ],
    'Data Finansial': [
      { label: 'NPWP', value: user.npwp, icon: Hash },
      { label: 'Alamat NPWP', value: user.alamatNpwp, icon: Home },
      { label: 'No. Rekening', value: user.noRek, icon: Banknote },
    ]
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-gray-800">Detail Data Pengguna</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 space-y-8">
          {Object.entries(sections).map(([title, items]) => (
            <div key={title}>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">{title}</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                {items.map(item => (
                  item.value ? (
                    <div key={item.label} className="flex items-start space-x-3">
                      <item.icon className="h-5 w-5 text-gray-400 flex-shrink-0 mt-1" aria-hidden="true" />
                      <div className="flex-1">
                        <dt className="text-sm font-medium text-gray-500">{item.label}</dt>
                        <dd className="mt-1 text-sm font-semibold text-gray-900">{item.value}</dd>
                      </div>
                    </div>
                  ) : null
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


const UserListPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const userList = await getAllUsers();
        setUsers(userList);
      } catch (error) {
        console.error("Gagal memuat data pengguna:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleRowClick = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  // Fungsi untuk mendapatkan style badge berdasarkan role
  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'penulis':
        return 'bg-blue-100 text-blue-800';
      case 'redaksi':
        return 'bg-green-100 text-green-800';
      default: // user
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fungsi untuk mengubah nama role agar lebih mudah dibaca
  const formatRoleName = (role) => {
    if (role === 'user') return 'Penaskah';
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <>
      {isModalOpen && <UserDetailModal user={selectedUser} onClose={() => setIsModalOpen(false)} />}
      
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Data Diri Pengguna</h1>
          <p className="mt-1 text-gray-600">Daftar semua pengguna yang telah terdaftar di sistem.</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading ? (
            <p className="p-8 text-center text-gray-500">Memuat data pengguna...</p>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No. HP</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kota</th>
                    {/* PERUBAHAN: Menambahkan kolom Kategori */}
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleRowClick(user)}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{user.nama}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{user.email}</div>
                      </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{user.nomerHp || '-'}</div>
                      </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{user.kota || '-'}</div>
                      </td>
                      {/* PERUBAHAN: Menampilkan data Kategori/Role */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadge(user.role)}`}>
                          {formatRoleName(user.role)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center p-12">
              <UserCircle size={48} className="mx-auto text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-800">Belum Ada Pengguna Terdaftar</h3>
              <p className="mt-1 text-sm text-gray-500">Data pengguna akan muncul di sini setelah mereka mendaftar.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserListPage;
