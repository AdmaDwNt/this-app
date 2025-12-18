"use client";

import Image from "next/image";
import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  X,
  ExternalLink,
  Instagram,
  Youtube,
  Twitter,
  Video,
} from "lucide-react";

const socialLinks = [
  {
    label: "TikTok",
    value: "@didinjayakomputer",
    url: "https://tiktok.com/@didinjayakomputer",
    icon: <Video size={18} />,
  },
  {
    label: "Instagram",
    value: "@didinjayakomputer",
    url: "https://instagram.com/didinjayakomputer",
    icon: <Instagram size={18} />,
  },
  {
    label: "YouTube",
    value: "Didin Jaya Komputer",
    url: "https://youtube.com/@didinjayakomputer",
    icon: <Youtube size={18} />,
  },
  {
    label: "X (Twitter)",
    value: "@didinjaya27",
    url: "https://x.com/didinjaya27",
    icon: <Twitter size={18} />,
  },
];

const webLinks = [
  {
    label: "Main Website",
    value: "djkomputer.com",
    url: "https://djkomputer.com",
  },
  {
    label: "CCTV Kediri",
    value: "cctvkediri.com",
    url: "https://cctvkediri.com",
  },
  {
    label: "Running Text",
    value: "runningtextkediri.com",
    url: "https://runningtextkediri.com",
  },
  {
    label: "Fingerprint",
    value: "fingerprintkediri.com",
    url: "https://fingerprintkediri.com",
  },
];

export default function Footer() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalData, setModalData] = useState({ title: "", value: "", url: "" });

  // Helper function untuk menangani klik pintar
  const handleSmartClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    title: string,
    value: string,
    url: string
  ) => {
    // Cek jika user menekan tombol modifier (Ctrl, Command, Shift, Alt)
    // Jika YA: Biarkan browser melakukan default behavior (buka tab baru)
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      return;
    }

    // Jika TIDAK (Klik biasa): Cegah navigasi langsung, tampilkan Modal
    e.preventDefault();
    setModalData({ title, value, url });
    setIsOpen(true);
  };

  return (
    <>
      <footer className="bg-midnight text-slate-400 py-10 border-t border-slate-800 w-full relative z-10 text-sm">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-5 lg:gap-8">
          {/* KOLOM 1: Brand Info */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative w-8 h-8">
                <Image
                  src="/logo.png"
                  alt="Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <h2 className="text-white text-lg font-bold tracking-tight">
                CV. DIDIN JAYA
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 mb-4">
              Mitra teknologi terpercaya untuk solusi IT, Keamanan CCTV, dan
              Digitalisasi bisnis Anda.
            </p>

            <div className="flex gap-3 mt-4">
              {socialLinks.map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) =>
                    handleSmartClick(e, item.label, item.value, item.url)
                  }
                  className="bg-slate-800 p-2 rounded-full hover:bg-cyan hover:text-white transition-colors duration-300 flex items-center justify-center"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* KOLOM 2: Jaringan Website */}
          <div>
            <h3 className="text-white font-bold mb-3 text-base">Network</h3>
            <ul className="space-y-2">
              {webLinks.map((web, idx) => (
                <li key={idx}>
                  <a
                    href={web.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) =>
                      handleSmartClick(
                        e,
                        "Official Website",
                        web.value,
                        web.url
                      )
                    }
                    className="hover:text-cyan transition-colors text-left flex items-center gap-2 cursor-pointer"
                  >
                    <Globe size={14} className="text-slate-600" />
                    {web.value}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* KOLOM 3: Kontak Kami */}
          <div>
            <h3 className="text-white font-bold mb-3 text-base">Kontak</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://share.google/ghuy1F1boN9uWrHEn"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) =>
                    handleSmartClick(
                      e,
                      "Lokasi Kantor",
                      "Jl. Raya Kediri - Pare, Jatim",
                      "https://share.google/ghuy1F1boN9uWrHEn"
                    )
                  }
                  className="flex items-start gap-3 hover:text-cyan transition text-left w-full cursor-pointer"
                >
                  <MapPin size={16} className="text-cyan mt-0.5" />
                  <span>Jl. Raya Kediri - Pare, Jatim</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/6281276432772"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) =>
                    handleSmartClick(
                      e,
                      "WhatsApp / Telepon",
                      "+62 812-7643-2772",
                      "https://wa.me/6281276432772"
                    )
                  }
                  className="flex items-center gap-3 hover:text-cyan transition text-left w-full cursor-pointer"
                >
                  <Phone size={16} className="text-cyan" />
                  <span>+62 812-7643-2772</span>
                </a>
              </li>
              <li className="flex items-center gap-3 cursor-default">
                <Mail size={16} className="text-cyan" />
                <span>admin@didinjaya.com</span>
              </li>
            </ul>
          </div>

          {/* KOLOM 4: Jam Layanan */}
          <div>
            <h3 className="text-white font-bold mb-3 text-base">Jam Layanan</h3>
            <ul className="space-y-2 border-l-2 border-slate-800 pl-4">
              <li className="flex justify-between w-full max-w-[200px]">
                <span>Senin - Sabtu</span>{" "}
                <span className="text-white font-medium">09.00 - 17.00</span>
              </li>
              <li className="flex justify-between w-full max-w-[200px] text-red-500 font-bold">
                <span>Minggu</span> <span>Libur</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-600">
          &copy; {new Date().getFullYear()} CV. DIDIN JAYA. All rights reserved.
        </div>
      </footer>

      {/* MODAL COMPONENT */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-[#121212] border border-slate-800 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden scale-100 transform transition-all cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#1a1a1a]">
              <div className="flex items-center gap-2 text-slate-300 font-medium text-sm">
                <Globe size={14} />
                <span>Official Link</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition bg-slate-800/50 p-1 rounded-full"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5">
              <div className="mb-1 text-xs text-slate-500 uppercase tracking-wider font-semibold">
                {modalData.title}
              </div>

              <a
                href={modalData.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between bg-slate-900 border border-slate-700 hover:border-cyan hover:bg-slate-800 p-4 rounded-xl transition-all duration-300"
              >
                <div>
                  <h4 className="text-white font-bold text-lg group-hover:text-cyan transition-colors">
                    {modalData.value}
                  </h4>
                  <span className="text-xs text-slate-500 group-hover:text-slate-400">
                    Klik untuk membuka
                  </span>
                </div>
                <div className="bg-slate-800 p-2 rounded-full group-hover:bg-cyan group-hover:text-black transition-colors">
                  <ExternalLink size={20} />
                </div>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
