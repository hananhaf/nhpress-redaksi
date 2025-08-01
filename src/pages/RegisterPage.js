// FILE: src/pages/RegisterPage.js
// DESKRIPSI: Diperbarui untuk menghilangkan opsi "Kirim Naskah".

import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { register } from '../services/firebaseService';

const RegisterPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        // Default diubah menjadi "Gabung Penulis"
        tujuanPendaftaran: location.state?.purpose || 'Gabung Penulis',
        nama: '', nik: '', nomerHp: '', alamat: '', tempatLahir: '', tanggalLahir: '',
        alamatKtp: '', kota: '', kodePos: '', telpRumah: '', statusPerkawinan: 'Belum Menikah',
        npwp: '', telpKantor: '', alamatNpwp: '', noRek: '', email: '',
        password: '', confirmPassword: ''
    });
    
    const [captchaInput, setCaptchaInput] = useState('');
    const [captcha, setCaptcha] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => { generateCaptcha(); }, []);

    const generateCaptcha = () => {
        const randomString = Math.random().toString(36).substring(2, 8);
        setCaptcha(randomString);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            return setError("Password dan konfirmasi password tidak cocok.");
        }
        if (captchaInput.toLowerCase() !== captcha) {
            generateCaptcha();
            return setError("Captcha yang Anda masukkan salah.");
        }

        setLoading(true);
        try {
            await register(formData); 
            setSuccess('Pendaftaran berhasil! Anda akan diarahkan ke halaman login.');
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            if (err.code === 'auth/weak-password') {
                setError("Peringatan: Password minimal harus 6 karakter.");
            } else if (err.code === 'auth/email-already-in-use') {
                setError("Peringatan: Alamat email ini sudah terdaftar.");
            } else {
                setError("Peringatan: Terjadi kesalahan saat pendaftaran.");
            }
        } finally {
            setLoading(false);
        }
    };

    const renderInput = (name, label, required = true, type = 'text', placeholder = '') => (
        <div>
            <label className="block text-sm font-medium text-gray-700">{label}{required && ' *'}</label>
            <input type={type} name={name} value={formData[name]} onChange={handleChange} required={required} placeholder={placeholder}
                   className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm" />
        </div>
    );

    return (
        <div className="bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold text-center text-gray-800">Buat Akun Baru</h1>
                <p className="text-center text-gray-500 mt-2">Sudah memiliki akun? <Link to="/login" className="font-medium text-amber-600 hover:underline">Masuk</Link></p>
                <hr className="my-6" />

                {error && <p className="text-red-600 bg-red-100 p-3 rounded-md text-center text-sm mb-4">{error}</p>}
                {success && <p className="text-green-600 bg-green-100 p-3 rounded-md text-center font-semibold mb-4">{success}</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tujuan Pendaftaran *</label>
                        <select name="tujuanPendaftaran" value={formData.tujuanPendaftaran} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm">
                            {/* Opsi "Kirim Naskah" dihilangkan */}
                            <option value="Gabung Penulis">Gabung Tim Penulis</option>
                            <option value="Gabung Redaksi">Gabung Tim Redaksi</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {renderInput('nama', 'Nama')}
                        {renderInput('nik', 'NIK/KTP')}
                        {renderInput('nomerHp', 'Nomer Hp')}
                        {renderInput('alamat', 'Alamat')}
                        {renderInput('tempatLahir', 'Tempat Lahir')}
                        {renderInput('tanggalLahir', 'Tanggal Lahir', true, 'date')}
                        {renderInput('alamatKtp', 'Alamat KTP')}
                        {renderInput('kota', 'Kota/Kab')}
                        {renderInput('kodePos', 'Kode Pos', false)}
                        {renderInput('telpRumah', 'Telp Rumah', false)}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status Perkawinan</label>
                            <select name="statusPerkawinan" value={formData.statusPerkawinan} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm">
                                <option>Belum Menikah</option>
                                <option>Menikah</option>
                                <option>Lainnya</option>
                            </select>
                        </div>
                        {renderInput('npwp', 'NPWP', false)}
                        {renderInput('telpKantor', 'Telp Kantor', false)}
                        {renderInput('alamatNpwp', 'Alamat NPWP', false)}
                        {renderInput('noRek', 'No Rek', false)}
                        {renderInput('email', 'Email', true, 'email')}
                        {renderInput('password', 'Password', true, 'password')}
                        {renderInput('confirmPassword', 'Confirm Password', true, 'password')}
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-gray-100 rounded-md">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700">Isi Captcha</label>
                            <input type="text" value={captchaInput} onChange={(e) => setCaptchaInput(e.target.value)} required
                                   className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm" />
                        </div>
                        <div className="flex items-center space-x-2">
                             <div className="px-4 py-2 bg-gray-300 rounded-md select-none tracking-widest font-mono text-xl italic line-through">
                                {captcha}
                            </div>
                            <button type="button" onClick={generateCaptcha} className="p-2 rounded-md hover:bg-gray-200" title="Generate Captcha Baru">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5m0-5h5V5M4 4l16 16" /></svg>
                            </button>
                        </div>
                    </div>
                    <div className="text-center pt-4">
                        <button type="submit" disabled={loading || success} className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-12 text-base rounded-md transition-colors">
                            {loading ? 'Memproses...' : 'Submit'}
                        </button>
                        <p className="mt-4"><Link to="/" className="text-sm font-medium text-gray-600 hover:text-amber-600">Kembali ke Halaman Awal</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterPage;
