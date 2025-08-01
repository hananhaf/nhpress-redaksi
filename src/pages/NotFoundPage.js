// src/pages/NotFoundPage.js
import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
    return (
        <div style={{textAlign: 'center', marginTop: '4rem'}}>
            <h1>404 - Halaman Tidak Ditemukan</h1>
            <p>Maaf, halaman yang Anda cari tidak ada.</p>
            <Link to="/" className="btn btn-primary">Kembali ke Home</Link>
        </div>
    );
}

export default NotFoundPage;