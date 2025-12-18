"use client";

import { useState } from "react";

// DATA PROJECT
const projects = [
  {
    id: 1,
    title: "Instalasi Smart Office Surabaya",
    category: "CCTV & Network",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    description: "Pemasangan 32 titik CCTV IP Cam dan setup jaringan LAN.",
  },
  {
    id: 2,
    title: "Sistem Kasir Restoran",
    category: "Software Dev",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    description: "Aplikasi POS Custom dengan manajemen stok real-time.",
  },
  {
    id: 3,
    title: "Videotron Masjid Agung",
    category: "Hardware",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    description: "Instalasi Videotron Outdoor 4x2 meter.",
  },
  {
    id: 4,
    title: "Maintenance Lab Sekolah",
    category: "Maintenance",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    description: "Perawatan berkala 40 unit PC Laboratorium.",
  },
];

export default function PortfolioPage() {
  const [filter, setFilter] = useState("All");
  const categories = [
    "All",
    "CCTV & Network",
    "Software Dev",
    "Hardware",
    "Maintenance",
  ];

  const filtered =
    filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-midnight mb-4">
          Galeri Project
        </h1>
        <p className="text-slate-600">
          Dokumentasi hasil kerja nyata tim CV. Didin Jaya.
        </p>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
              filter === cat
                ? "bg-midnight text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Video */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition border border-slate-100"
          >
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={item.videoUrl}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                title={item.title}
              ></iframe>
            </div>
            <div className="p-6">
              <div className="mb-2">
                <span className="text-xs font-bold text-cyan bg-cyan/10 px-2 py-1 rounded uppercase tracking-wider">
                  {item.category}
                </span>
              </div>
              <h3 className="text-xl font-bold text-midnight mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
