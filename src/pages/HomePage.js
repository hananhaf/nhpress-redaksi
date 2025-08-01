// FILE: src/pages/HomePage.js
// DESKRIPSI: Diperbarui untuk menghapus tombol "Kirim Naskah Buku".

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNews } from '../services/firebaseService';
import { Home, FileUp, FileCheck2, BookOpenCheck, ChevronLeft, ChevronRight } from 'lucide-react';

// Komponen Carousel (Diperbarui untuk mobile)
const NewsCarousel = () => {
  const [news, setNews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const getItemsPerPage = () => window.innerWidth < 1024 ? 1 : 2;
  const [itemsPerPage, setItemsPerPage] = useState(getItemsPerPage());

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const newsData = await getNews();
        setNews(newsData);
      } catch (error) { console.error("Gagal memuat berita:", error); } 
      finally { setLoading(false); }
    };
    fetchNews();

    const handleResize = () => setItemsPerPage(getItemsPerPage());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalPages = news.length > 0 ? Math.ceil(news.length / itemsPerPage) : 0;

  const prevSlide = () => {
    const newIndex = currentIndex === 0 ? totalPages - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const nextSlide = () => {
    if (totalPages === 0) return;
    const newIndex = currentIndex === totalPages - 1 ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  if (loading) return <div className="text-center p-8 text-gray-500">Memuat informasi...</div>;
  if (news.length === 0) return <div className="text-center p-8 text-gray-500"><p>Belum ada berita.</p></div>;

  const currentNews = news.slice(currentIndex * itemsPerPage, (currentIndex + 1) * itemsPerPage);

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-12 relative">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {currentNews.map((item) => (
          <div key={item.id} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col sm:flex-row group">
            <div className="sm:w-1/3 flex-shrink-0">
              <img src={item.imageUrl || `https://placehold.co/400x300/f59e0b/ffffff?text=Berita`} alt={item.title} className="h-48 w-full object-cover sm:h-full" />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-amber-600 transition-colors">{item.title}</h3>
                {item.tags && <p className="mt-1 text-sm font-semibold text-red-500">{item.tags}</p>}
                <p className="mt-1 text-xs text-gray-500">{item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('id-ID') : ''}</p>
                <p className="mt-3 text-sm text-gray-600 line-clamp-3 sm:line-clamp-4">{item.content}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {totalPages > 1 && (
        <>
          <button onClick={prevSlide} className="absolute top-1/2 -left-2 sm:-left-4 -translate-y-1/2 bg-white hover:bg-gray-100 rounded-full p-2 shadow-md border"><ChevronLeft className="h-6 w-6" /></button>
          <button onClick={nextSlide} className="absolute top-1/2 -right-2 sm:-right-4 -translate-y-1/2 bg-white hover:bg-gray-100 rounded-full p-2 shadow-md border"><ChevronRight className="h-6 w-6" /></button>
        </>
      )}
    </div>
  );
};

const HomePage = () => {
  const submissionSteps = [
    { icon: Home, title: "Pilih Penerbit", description: "Portal kami adalah situs yang ditujukan bagi para penulis untuk mengirim naskah ke penerbit di Mizan Grup." },
    { icon: FileUp, title: "Upload Naskah", description: "Isi data dan upload naskah Anda dengan format PDF, berukuran maksimal 50 Mb." },
    { icon: FileCheck2, title: "Proses Review", description: "Naskah akan direview oleh tim redaksi dari penerbit yang Anda pilih." },
    { icon: BookOpenCheck, title: "Naskah Diterima", description: "Naskah yang disetujui akan melalui proses lebih lanjut untuk kemudian diterbitkan." }
  ];

  return (
    <div className="w-full bg-white">
      {/* Section Hero */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-12 pb-12">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 text-gray-800">
            Bergabunglah Bersama Kami
          </h1>
          <p className="text-base sm:text-lg md:text-xl max-w-3xl mx-auto text-gray-600">
            Kami membuka kesempatan bagi penulis berbakat dan para profesional untuk menjadi bagian dari tim redaksi Nur Hidayah Press.
          </p>
          {/* PERUBAHAN: Menghapus tombol "Kirim Naskah Buku" */}
          <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-4">
            <Link to="/register" state={{ purpose: 'Gabung Penulis' }} className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 text-lg font-bold rounded-full transition-transform transform hover:scale-105 shadow-lg">
              Gabung Tim Penulis
            </Link>
            <Link to="/register" state={{ purpose: 'Gabung Redaksi' }} className="bg-gray-700 hover:bg-gray-800 text-white px-8 py-3 text-lg font-bold rounded-full transition-transform transform hover:scale-105 shadow-lg">
              Gabung Tim Redaksi
            </Link>
          </div>
          <div className="mt-8 w-full max-w-5xl px-4">
              <img src="/images/bg.png" alt="Ilustrasi Tim Penulis dan Redaksi" className="w-full h-auto" />
          </div>
      </section>

      {/* Seksi Carousel Berita */}
      <section className="py-16 bg-gray-50">
        <div className="text-center mb-12 px-4">
          <h2 className="text-3xl font-bold text-gray-900">Berita & Syiar</h2>
          <p className="mt-2 text-lg text-gray-600">Kegiatan terbaru dari redaksi Nur Hidayah Press.</p>
        </div>
        <NewsCarousel />
      </section>

      {/* Section Cara Kirim Naskah */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Cara Kirim Naskah</h2>
            <p className="mt-4 text-lg text-gray-600">Alur pengiriman naskah yang mudah dan terorganisir.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {submissionSteps.map((step, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg flex items-center space-x-6">
                <div className="flex-shrink-0 bg-amber-500 text-white p-5 rounded-xl shadow-md">
                  <step.icon className="w-10 h-10" />
                </div>
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-20">
            <div className="bg-amber-500 rounded-2xl shadow-lg p-8 md:p-12 flex flex-col md:flex-row justify-between items-center text-center md:text-left">
                <div className="text-white mb-6 md:mb-0">
                    <h2 className="text-3xl font-bold">Belum memiliki akun?</h2>
                    <p className="mt-2 text-lg opacity-90">Daftarkan dan ajukan naskahmu disini.</p>
                </div>
                <div className="flex-shrink-0">
                    <Link to="/register" className="bg-white text-amber-600 font-bold px-8 py-3 rounded-full text-lg transition-transform transform hover:scale-105 shadow-md">
                        Daftar
                    </Link>
                </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
