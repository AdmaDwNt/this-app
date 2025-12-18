"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// DATA DUMMY PORTFOLIO
const teaserProjects = [
  {
    id: 1,
    title: "Smart Office Surabaya",
    category: "CCTV & Network",
    thumbnail: "https://placehold.co/600x400/0F172A/FFF?text=Smart+Office",
  },
  {
    id: 2,
    title: "Sistem Kasir Restoran",
    category: "Software",
    thumbnail: "https://placehold.co/600x400/FF6600/FFF?text=Aplikasi+POS",
  },
  {
    id: 3,
    title: "Videotron Masjid Agung",
    category: "Hardware",
    thumbnail: "https://placehold.co/600x400/00A3FF/000?text=Videotron",
  },
];

// DATA TESTIMONI
const testimonials = [
  {
    id: 1,
    name: "Budi Santoso",
    role: "Manager Restoran",
    text: "Sistem kasir dari CV Didin Jaya sangat membantu operasional kami. Laporannya lengkap dan mudah dipakai.",
  },
  {
    id: 2,
    name: "PT. Maju Mundur",
    role: "Klien Korporat",
    text: "Instalasi CCTV sangat rapi dan teknisinya responsif. Sangat direkomendasikan untuk kantor.",
  },
  {
    id: 3,
    name: "Siti Aminah",
    role: "Kepala Sekolah",
    text: "Maintenance lab komputer jadi lebih mudah sejak bekerjasama dengan tim Pak Didin.",
  },
];

export default function HomePage() {
  // STATE TRACKING
  const [notaId, setNotaId] = useState("");
  const [trackResult, setTrackResult] = useState<any | null>(null);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // STATE PRODUK
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProd, setLoadingProd] = useState(true);

  // 1. FETCH DATA
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          orderBy("createdAt", "desc"),
          limit(4)
        );
        const snap = await getDocs(q);
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingProd(false);
      }
    };
    fetchProducts();
  }, []);

  // 2. TRACKING LOGIC
  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notaId) return;
    setLoadingTrack(true);
    setErrorMsg("");
    setTrackResult(null);
    try {
      const q = query(
        collection(db, "services"),
        where("notaId", "==", notaId)
      );
      const snap = await getDocs(q);
      if (!snap.empty) setTrackResult(snap.docs[0].data());
      else setErrorMsg("Nomor Nota tidak ditemukan.");
    } catch (err) {
      setErrorMsg("Gagal memuat data. Periksa koneksi internet Anda.");
    } finally {
      setLoadingTrack(false);
    }
  };

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  return (
    <div className="flex flex-col w-full font-sans bg-slate-50 text-slate-900 overflow-x-hidden selection:bg-[#FF6600] selection:text-white">
      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-32 lg:pt-48 lg:pb-48 overflow-hidden">
        {/* Background Patterns */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]"></div>
        </div>
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[#FF6600]/20 rounded-full blur-[120px] animate-pulse pointer-events-none"></div>
        <div className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] bg-[#00A3FF]/20 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8 animate-in slide-in-from-left duration-700 fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6600]"></span>
              </span>
              <span className="text-[#FF6600] text-xs font-bold uppercase tracking-wider">
                Solusi IT Terintegrasi #1
              </span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-extrabold text-[#0F172A] leading-[1.1] tracking-tight">
              Teknologi Cerdas, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6600] to-orange-500">
                Bisnis Melesat.
              </span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-lg">
              Kami menyatukan keamanan CCTV, jaringan stabil, dan software
              canggih agar Anda bisa fokus membesarkan bisnis tanpa kendala
              teknis.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="https://wa.me/6281234567890"
                className="group px-8 py-4 bg-[#FF6600] text-white rounded-2xl font-bold shadow-xl shadow-orange-500/20 flex items-center gap-3 hover:bg-orange-600 hover:-translate-y-1 transition-all"
              >
                <span>Konsultasi Gratis</span>
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
              <Link
                href="#products"
                className="px-8 py-4 rounded-2xl bg-white border border-slate-200 font-bold text-slate-600 hover:border-[#FF6600] hover:text-[#FF6600] hover:shadow-lg transition-all"
              >
                Lihat Katalog
              </Link>
            </div>

            <div className="flex gap-8 pt-8 border-t border-slate-200">
              <div>
                <p className="text-3xl font-extrabold text-[#0F172A]">500+</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                  Proyek Selesai
                </p>
              </div>
              <div className="w-px h-12 bg-slate-200"></div>
              <div>
                <p className="text-3xl font-extrabold text-[#0F172A]">7th</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                  Pengalaman
                </p>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block perspective-1000">
            <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-[6px] border-white bg-[#0F172A] aspect-video group transform hover:rotate-y-2 hover:rotate-x-2 transition duration-700 ease-out">
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 bg-cover bg-center">
                <div className="absolute inset-0 bg-[url('https://placehold.co/800x450/0F172A/FFF?text=Video+Profile')] opacity-50 mix-blend-overlay bg-cover"></div>
                <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition hover:bg-[#FF6600] relative z-10 border border-white/20 shadow-lg">
                  <svg
                    className="w-8 h-8 text-white ml-1"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <p className="text-white relative z-10 mt-6 font-bold tracking-[0.2em] text-xs uppercase">
                  Tonton Video Profil
                </p>
              </div>
            </div>

            {/* Floating Card */}
            <div className="absolute -bottom-10 -left-10 bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 max-w-xs animate-bounce-slow">
              <div className="flex items-center gap-3 mb-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Live Project
                </p>
              </div>
              <p className="text-[#0F172A] font-bold text-sm leading-snug">
                Instalasi Smart Office Surabaya
              </p>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                <div className="bg-gradient-to-r from-[#00A3FF] to-blue-400 h-full rounded-full w-[85%] animate-pulse"></div>
              </div>
              <div className="flex justify-between mt-2 text-[10px] font-medium text-slate-400">
                <span>Progress</span>
                <span>85%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LAYANAN (Grid Modern) */}
      <section
        id="services"
        className="py-24 px-6 bg-white rounded-t-[3rem] shadow-[0_-20px_40px_-15px_rgba(0,0,0,0.05)] relative z-20"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <span className="text-[#FF6600] font-bold text-sm uppercase tracking-widest mb-3 block">
              Layanan Kami
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] mb-6 tracking-tight">
              Solusi Lengkap <br /> Satu Pintu.
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Kami menyediakan ekosistem IT lengkap agar Anda tidak perlu
              berurusan dengan banyak vendor.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="group bg-slate-50 p-10 rounded-[2.5rem] hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition duration-500 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6600]/5 rounded-bl-[100%] transition-all group-hover:w-full group-hover:h-full group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-orange-50/30 group-hover:rounded-none"></div>
              <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-[#FF6600] mb-8 group-hover:scale-110 group-hover:bg-[#FF6600] group-hover:text-white transition duration-300 shadow-md relative z-10">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A] mb-4 relative z-10">
                CCTV & Security
              </h3>
              <p className="text-slate-600 leading-relaxed mb-8 relative z-10">
                Instalasi sistem keamanan terintegrasi. IP Cam resolusi tinggi,
                akses kontrol gedung, dan pemantauan jarak jauh via HP.
              </p>
              <Link
                href="#cctv"
                className="relative z-10 inline-flex items-center text-[#FF6600] font-bold group-hover:gap-2 transition-all"
              >
                Pelajari Lebih Lanjut{" "}
                <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                  →
                </span>
              </Link>
            </div>

            {/* Card 2 */}
            <div className="group bg-slate-50 p-10 rounded-[2.5rem] hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition duration-500 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#00A3FF]/5 rounded-bl-[100%] transition-all group-hover:w-full group-hover:h-full group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-cyan-50/30 group-hover:rounded-none"></div>
              <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-[#00A3FF] mb-8 group-hover:scale-110 group-hover:bg-[#00A3FF] group-hover:text-white transition duration-300 shadow-md relative z-10">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A] mb-4 relative z-10">
                Hardware & IT Support
              </h3>
              <p className="text-slate-600 leading-relaxed mb-8 relative z-10">
                Pengadaan laptop/PC kantor, instalasi jaringan LAN/WiFi yang
                stabil, serta kontrak maintenance rutin.
              </p>
              <Link
                href="#hardware"
                className="relative z-10 inline-flex items-center text-[#00A3FF] font-bold group-hover:gap-2 transition-all"
              >
                Pelajari Lebih Lanjut{" "}
                <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                  →
                </span>
              </Link>
            </div>

            {/* Card 3 */}
            <div className="group bg-slate-50 p-10 rounded-[2.5rem] hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition duration-500 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#0F172A]/5 rounded-bl-[100%] transition-all group-hover:w-full group-hover:h-full group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-slate-200/30 group-hover:rounded-none"></div>
              <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-[#0F172A] mb-8 group-hover:scale-110 group-hover:bg-[#0F172A] group-hover:text-white transition duration-300 shadow-md relative z-10">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A] mb-4 relative z-10">
                Software Development
              </h3>
              <p className="text-slate-600 leading-relaxed mb-8 relative z-10">
                Pembuatan website profesional, aplikasi kasir (POS), dan sistem
                manajemen kustom sesuai alur bisnis Anda.
              </p>
              <Link
                href="#software"
                className="relative z-10 inline-flex items-center text-[#0F172A] font-bold group-hover:gap-2 transition-all"
              >
                Pelajari Lebih Lanjut{" "}
                <span className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MENGAPA KAMI */}
      <section className="py-24 bg-[#0F172A] text-white relative overflow-hidden">
        {/* Decorative Grid on Dark Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center relative z-10">
          <div>
            <span className="text-[#00A3FF] font-bold text-sm uppercase tracking-widest mb-3 block">
              Kenapa Memilih Kami?
            </span>
            <h2 className="text-4xl font-bold mb-8 leading-tight">
              Standar Tinggi untuk <br /> Kepuasan Anda.
            </h2>

            {/* Timeline Style List */}
            <div className="space-y-8 relative pl-4">
              {/* Line connector */}
              <div className="absolute left-[27px] top-8 bottom-8 w-0.5 bg-slate-700/50"></div>

              <div className="flex gap-6 relative">
                <div className="w-14 h-14 bg-[#FF6600] rounded-2xl flex items-center justify-center shrink-0 font-bold text-xl shadow-[0_0_20px_rgba(255,102,0,0.3)] z-10">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-xl mb-2">
                    Teknisi Tersertifikasi
                  </h4>
                  <p className="text-slate-400 text-base leading-relaxed">
                    Tim kami bukan teknisi otodidak sembarangan. Kami memiliki
                    sertifikasi resmi untuk penanganan jaringan dan keamanan.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 relative">
                <div className="w-14 h-14 bg-[#00A3FF] rounded-2xl flex items-center justify-center shrink-0 font-bold text-xl shadow-[0_0_20px_rgba(0,163,255,0.3)] z-10">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-xl mb-2">
                    Respon Cepat & Transparan
                  </h4>
                  <p className="text-slate-400 text-base leading-relaxed">
                    Kami menghargai waktu Anda. Layanan perbaikan dan konsultasi
                    dilakukan dengan cepat tanpa biaya tersembunyi.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 relative">
                <div className="w-14 h-14 bg-slate-800 border border-slate-600 rounded-2xl flex items-center justify-center shrink-0 font-bold text-xl z-10">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-xl mb-2">Garansi Purna Jual</h4>
                  <p className="text-slate-400 text-base leading-relaxed">
                    Kami tidak lari setelah pemasangan selesai. Garansi hardware
                    dan support teknis selalu kami berikan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[500px] bg-slate-800/50 rounded-[3rem] overflow-hidden border border-slate-700/50 backdrop-blur-sm group">
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] to-transparent z-10"></div>
            {/* Placeholder Image */}
            <div className="absolute inset-0 flex items-center justify-center text-slate-500 font-bold text-xl bg-[url('https://placehold.co/600x800/1e293b/FFF?text=Team+Work')] bg-cover bg-center transition-transform duration-700 group-hover:scale-105"></div>
            <div className="absolute bottom-8 left-8 z-20">
              <p className="text-white font-bold text-xl">Didin Jaya Team</p>
              <p className="text-slate-400 text-sm">Professional & Dedicated</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KATALOG TERBARU */}
      <section id="products" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-4xl font-bold text-[#0F172A] mb-3 tracking-tight">
                Produk Pilihan
              </h2>
              <p className="text-slate-600 text-lg">
                Perangkat IT berkualitas yang siap kirim hari ini.
              </p>
            </div>
            <Link
              href="/products"
              className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-[#0F172A] hover:text-white transition shadow-sm flex items-center gap-2"
            >
              Lihat Semua <span className="text-lg">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {loadingProd ? (
              [1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-[400px] bg-slate-200 rounded-3xl animate-pulse"
                ></div>
              ))
            ) : products.length === 0 ? (
              <div className="col-span-4 text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-3xl text-slate-400">
                <p>Belum ada produk yang ditampilkan.</p>
              </div>
            ) : (
              products.map((item) => (
                <div
                  key={item.id}
                  className="group bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-2xl transition duration-500 overflow-hidden flex flex-col relative"
                >
                  {/* Badge Stock (Optional) */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full border border-green-200">
                      READY
                    </span>
                  </div>

                  <div className="relative h-64 bg-slate-100/50 overflow-hidden p-8 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition duration-500"
                      onError={(e) =>
                        (e.currentTarget.src =
                          "https://placehold.co/400x300?text=Produk")
                      }
                    />
                    <div className="absolute bottom-4 left-4">
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[#00A3FF]/10 text-[#00A3FF] border border-blue-100">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-bold text-[#0F172A] text-lg mb-2 line-clamp-2 leading-tight min-h-[3rem]">
                      {item.name}
                    </h3>
                    <div className="mt-auto pt-4 border-t border-slate-100">
                      <p className="text-[#FF6600] font-extrabold text-xl mb-4">
                        {formatRupiah(item.price)}
                      </p>
                      <Link
                        href={`https://wa.me/6281234567890?text=Halo%20saya%20tertarik%20${item.name}`}
                        className="flex w-full py-3 bg-[#0F172A] text-white justify-center items-center gap-2 rounded-xl font-bold hover:bg-[#FF6600] transition active:scale-95"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.084 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                        </svg>
                        Pesan
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 5. TRACKING SERVICE (Focus Area) */}
      <section id="tracking" className="py-24 bg-white relative">
        <div className="absolute top-0 left-0 w-full h-24 bg-slate-50 rounded-b-[50%] scale-x-110"></div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div className="mb-12">
            <span className="inline-flex p-4 bg-gradient-to-br from-orange-50 to-orange-100 text-[#FF6600] rounded-2xl mb-6 shadow-sm ring-1 ring-orange-200">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <h2 className="text-4xl font-bold text-[#0F172A] mb-4 tracking-tight">
              Cek Status Service
            </h2>
            <p className="text-slate-500 max-w-lg mx-auto text-lg">
              Pantau perbaikan perangkat Anda secara real-time. Masukkan Nomor
              Nota Anda di bawah ini.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 p-2 shadow-2xl shadow-slate-200/50 max-w-2xl mx-auto relative overflow-hidden">
            <div className="bg-slate-50 p-8 rounded-[1.5rem] border border-slate-100">
              <form
                onSubmit={handleTrack}
                className="flex flex-col sm:flex-row gap-4 relative z-10"
              >
                <div className="flex-1 relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="SRV-XXXXX"
                    className="w-full pl-12 pr-6 py-4 rounded-xl border border-slate-300 focus:ring-4 focus:ring-orange-100 focus:border-[#FF6600] outline-none font-mono font-bold text-lg uppercase bg-white text-[#0F172A] placeholder:text-slate-300 placeholder:font-sans transition-all"
                    value={notaId}
                    onChange={(e) => setNotaId(e.target.value)}
                  />
                </div>
                <button
                  disabled={loadingTrack}
                  className="bg-[#0F172A] text-white py-4 px-8 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg font-bold text-lg hover:bg-[#FF6600] transition active:scale-95 transform min-w-[120px]"
                >
                  {loadingTrack ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
                  ) : (
                    "Cek"
                  )}
                </button>
              </form>
            </div>

            {/* HASIL TRACKING - RECEIPT STYLE */}
            {errorMsg && (
              <div className="mt-4 mx-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium animate-in fade-in relative z-10 border border-red-100 flex items-center gap-2 justify-center">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {errorMsg}
              </div>
            )}

            {trackResult && (
              <div className="mt-4 mx-4 mb-4 bg-white p-0 rounded-xl border border-slate-200 text-left animate-in slide-in-from-bottom-4 overflow-hidden relative shadow-inner">
                {/* Header Ticket */}
                <div className="bg-[#0F172A] p-6 text-white flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">
                      Nota Service
                    </p>
                    <p className="font-mono text-xl font-bold tracking-widest mt-1">
                      {notaId}
                    </p>
                  </div>
                  <div
                    className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                      trackResult.status === "Selesai"
                        ? "bg-green-500 text-white"
                        : "bg-yellow-500 text-black"
                    }`}
                  >
                    {trackResult.status}
                  </div>
                </div>

                <div className="p-8">
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                    <div>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                        Pelanggan
                      </p>
                      <p className="font-bold text-slate-800 text-lg">
                        {trackResult.customerName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                        Estimasi Biaya
                      </p>
                      <p className="font-bold text-[#FF6600] text-lg">
                        {formatRupiah(trackResult.cost)}
                      </p>
                    </div>
                    <div className="col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex justify-between mb-2">
                        <p className="text-slate-400 text-xs font-bold uppercase">
                          Perangkat
                        </p>
                        <p className="text-slate-800 font-bold text-sm">
                          {trackResult.device}
                        </p>
                      </div>
                      <div className="flex justify-between">
                        <p className="text-slate-400 text-xs font-bold uppercase">
                          Keluhan
                        </p>
                        <p className="text-slate-800 text-sm italic">
                          "{trackResult.problem}"
                        </p>
                      </div>
                    </div>
                  </div>

                  {trackResult.status === "Selesai" && (
                    <div className="mt-6 flex items-center gap-3 text-green-700 bg-green-50 p-4 rounded-xl border border-green-100">
                      <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center shrink-0">
                        <svg
                          className="w-5 h-5 text-green-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                      <p className="text-sm font-bold leading-tight">
                        Unit siap diambil. Mohon bawa nota asli saat
                        pengambilan.
                      </p>
                    </div>
                  )}
                </div>
                {/* Decoration Zigzag Bottom (CSS Trick or simplified border) */}
                <div className="h-2 w-full bg-[linear-gradient(45deg,transparent_33.333%,#cbd5e1_33.333%,#cbd5e1_66.667%,transparent_66.667%),linear-gradient(-45deg,transparent_33.333%,#cbd5e1_33.333%,#cbd5e1_66.667%,transparent_66.667%)] bg-[size:10px_20px] opacity-30"></div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONI */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-[#0F172A] mb-16">
            Dipercaya Oleh Mitra Kami
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col h-full hover:-translate-y-2 transition duration-300"
              >
                <div className="flex gap-1 mb-6 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-slate-600 mb-8 italic flex-1 text-lg leading-relaxed">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-4 pt-6 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-[#0F172A]">{t.name}</p>
                    <p className="text-xs text-[#00A3FF] font-bold uppercase tracking-wide">
                      {t.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA FINAL (Menjadi penutup halaman) */}
      <section className="py-24 bg-[#0F172A] relative overflow-hidden px-6">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#FF6600]/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#00A3FF]/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10 text-white">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-8 leading-tight">
            Siap Mengembangkan <br />{" "}
            <span className="text-[#FF6600]">Bisnis Anda?</span>
          </h2>
          <p className="text-slate-300 mb-12 text-lg max-w-2xl mx-auto font-medium leading-relaxed">
            Jangan biarkan masalah IT menghambat pertumbuhan perusahaan.
            Konsultasikan kebutuhan Anda sekarang, Gratis.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <Link
              href="https://wa.me/6281234567890"
              className="bg-[#FF6600] text-white font-bold px-10 py-5 rounded-2xl shadow-xl shadow-orange-900/50 hover:bg-orange-600 hover:scale-105 transition-all text-lg flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.084 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              Chat WhatsApp
            </Link>
            <Link
              href="#products"
              className="bg-transparent border-2 border-slate-600 text-white font-bold px-10 py-5 rounded-2xl hover:bg-white hover:text-[#0F172A] transition-all text-lg"
            >
              Lihat Katalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
