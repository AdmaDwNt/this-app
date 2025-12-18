"use client";

import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    serviceRevenue: 0,
    serviceActive: 0,
    totalKasbon: 0,
    lowStockCount: 0,
    employeeCount: 0,
  });

  const [recentServices, setRecentServices] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. SERVICES MONITORING
    // Ambil semua service untuk hitung omzet & status
    const unsubService = onSnapshot(
      query(collection(db, "services"), orderBy("createdAt", "desc")),
      (snap) => {
        let revenue = 0;
        let active = 0;
        const recent: any[] = [];

        snap.forEach((doc) => {
          const data = doc.data();
          // Hitung Omzet (Hanya yang Selesai)
          if (data.status === "Selesai") {
            revenue += Number(data.cost || 0);
          }
          // Hitung Active (Pending/Proses)
          if (data.status === "Pending" || data.status === "Proses") {
            active++;
          }
          // Ambil 5 data terbaru untuk tabel
          if (recent.length < 5) {
            recent.push({ id: doc.id, ...data });
          }
        });

        setStats((prev) => ({
          ...prev,
          serviceRevenue: revenue,
          serviceActive: active,
        }));
        setRecentServices(recent);
      }
    );

    // 2. KASBON MONITORING (Total Piutang)
    const unsubKasbon = onSnapshot(
      query(collection(db, "cash_advances"), where("status", "==", "OPEN")),
      (snap) => {
        const total = snap.docs.reduce(
          (acc, curr) => acc + Number(curr.data().amount || 0),
          0
        );
        setStats((prev) => ({ ...prev, totalKasbon: total }));
      }
    );

    // 3. PRODUCT MONITORING (Stok Menipis)
    const unsubProduct = onSnapshot(collection(db, "products"), (snap) => {
      let lowCount = 0;
      const lowItems: any[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        if (Number(data.stock) <= 5) {
          lowCount++;
          if (lowItems.length < 5) lowItems.push({ id: doc.id, ...data });
        }
      });
      setStats((prev) => ({ ...prev, lowStockCount: lowCount }));
      setLowStockItems(lowItems);
    });

    // 4. EMPLOYEE COUNT
    const unsubEmp = onSnapshot(collection(db, "employees"), (snap) => {
      setStats((prev) => ({ ...prev, employeeCount: snap.size }));
      setLoading(false);
    });

    return () => {
      unsubService();
      unsubKasbon();
      unsubProduct();
      unsubEmp();
    };
  }, []);

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  // Greeting berdasarkan waktu
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? "Selamat Pagi"
      : hour < 15
      ? "Selamat Siang"
      : hour < 18
      ? "Selamat Sore"
      : "Selamat Malam";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-midnight">
            {greeting}, Pak Didin! 👋
          </h1>
          <p className="text-slate-500 mt-1">
            Berikut adalah laporan operasional bisnis Anda hari ini.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <p className="text-sm font-bold text-slate-600">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* STATS CARDS (GRID 4 KOLOM) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* CARD 1: OMZET SERVICE */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan/10 to-blue-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-cyan/10 text-cyan rounded-xl">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
                Omzet Service
              </p>
            </div>
            <h3 className="text-2xl font-bold text-midnight">
              {formatRupiah(stats.serviceRevenue)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Total Pendapatan (Selesai)
            </p>
          </div>
        </div>

        {/* CARD 2: ANTRIAN SERVICE */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange/10 to-red-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange/10 text-orange rounded-xl">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
                Service Aktif
              </p>
            </div>
            <h3 className="text-3xl font-bold text-midnight">
              {stats.serviceActive}{" "}
              <span className="text-sm font-normal text-slate-400">Unit</span>
            </h3>
            <p className="text-xs text-orange mt-1 font-medium">
              Perlu Dikerjakan
            </p>
          </div>
        </div>

        {/* CARD 3: PIUTANG KASBON */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-500/10 to-pink-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-50 text-red-500 rounded-xl">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
                Piutang Karyawan
              </p>
            </div>
            <h3 className="text-2xl font-bold text-midnight">
              {formatRupiah(stats.totalKasbon)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Uang Belum Kembali</p>
          </div>
        </div>

        {/* CARD 4: TOTAL KARYAWAN */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">
                Total Karyawan
              </p>
            </div>
            <h3 className="text-3xl font-bold text-midnight">
              {stats.employeeCount}{" "}
              <span className="text-sm font-normal text-slate-400">Orang</span>
            </h3>
            <p className="text-xs text-purple-600 mt-1 font-medium">
              Tim Aktif
            </p>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          href="/admin/dashboard/services"
          className="p-4 bg-cyan text-white rounded-xl shadow-lg shadow-cyan/20 hover:bg-cyan/90 transition flex items-center justify-center gap-2 font-bold"
        >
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
              d="M12 4v16m8-8H4"
            />
          </svg>{" "}
          Input Service
        </Link>
        <Link
          href="/admin/dashboard/products"
          className="p-4 bg-white text-midnight border border-slate-200 rounded-xl hover:bg-slate-50 transition flex items-center justify-center gap-2 font-bold"
        >
          <svg
            className="w-5 h-5 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>{" "}
          Cek Stok
        </Link>
        <Link
          href="/admin/dashboard/cash-advance"
          className="p-4 bg-white text-midnight border border-slate-200 rounded-xl hover:bg-slate-50 transition flex items-center justify-center gap-2 font-bold"
        >
          <svg
            className="w-5 h-5 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>{" "}
          Input Kasbon
        </Link>
        <Link
          href="/admin/dashboard/payroll"
          className="p-4 bg-white text-midnight border border-slate-200 rounded-xl hover:bg-slate-50 transition flex items-center justify-center gap-2 font-bold"
        >
          <svg
            className="w-5 h-5 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>{" "}
          Payroll
        </Link>
      </div>

      {/* CONTENT GRID (2 COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* KOLOM KIRI: RECENT SERVICES (Lebar 2/3) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-lg text-midnight">
              Antrian Service Terbaru
            </h3>
            <Link
              href="/admin/dashboard/services"
              className="text-sm text-cyan hover:underline font-medium"
            >
              Lihat Semua →
            </Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase">
                <tr>
                  <th className="px-6 py-4">No. Nota</th>
                  <th className="px-6 py-4">Pelanggan</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Teknisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [1, 2, 3].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={4} className="h-12 bg-slate-50/50"></td>
                    </tr>
                  ))
                ) : recentServices.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400">
                      Belum ada service masuk.
                    </td>
                  </tr>
                ) : (
                  recentServices.map((srv) => (
                    <tr
                      key={srv.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-500">
                        {srv.notaId}
                      </td>
                      <td className="px-6 py-4 font-medium text-midnight">
                        {srv.customerName}
                        <br />
                        <span className="text-xs text-slate-400 font-normal">
                          {srv.device}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold border ${
                            srv.status === "Pending"
                              ? "bg-red-50 text-red-600 border-red-100"
                              : srv.status === "Proses"
                              ? "bg-blue-50 text-blue-600 border-blue-100"
                              : srv.status === "Selesai"
                              ? "bg-green-50 text-green-600 border-green-100"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {srv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600">
                        {srv.technician}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* KOLOM KANAN: STOK ALERT & INFO (Lebar 1/3) */}
        <div className="space-y-6">
          {/* Stok Alert Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
              <h3 className="font-bold text-midnight">Stok Menipis (≤ 5)</h3>
            </div>
            <div className="p-0">
              {loading ? (
                <div className="p-4 animate-pulse">Loading...</div>
              ) : lowStockItems.length === 0 ? (
                <div className="p-8 text-center">
                  <svg
                    className="w-12 h-12 text-green-200 mx-auto mb-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-sm text-slate-500">Aman! Stok melimpah.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {lowStockItems.map((item) => (
                    <li
                      key={item.id}
                      className="p-4 flex justify-between items-center hover:bg-red-50/50 transition"
                    >
                      <div>
                        <p className="font-bold text-sm text-midnight">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.category}
                        </p>
                      </div>
                      <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded">
                        Sisa: {item.stock}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {stats.lowStockCount > 5 && (
              <div className="p-3 bg-slate-50 text-center border-t border-slate-100">
                <Link
                  href="/admin/dashboard/products"
                  className="text-xs font-bold text-cyan hover:underline"
                >
                  Lihat {stats.lowStockCount - 5} lainnya →
                </Link>
              </div>
            )}
          </div>

          {/* Banner Promo / Info Internal */}
          <div className="bg-gradient-to-br from-midnight to-slate-800 rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <h3 className="font-bold text-lg relative z-10">Butuh Bantuan?</h3>
            <p className="text-sm text-slate-300 mt-2 relative z-10 mb-4">
              Jika ada kendala sistem atau bug, segera hubungi developer.
            </p>
            <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition relative z-10 border border-white/10">
              Hubungi Developer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
