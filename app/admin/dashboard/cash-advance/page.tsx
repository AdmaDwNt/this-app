"use client";

import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Tipe Data
interface Employee {
  id: string;
  name: string;
}
interface CashAdvance {
  id: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  status: "OPEN" | "SETTLED";
}

export default function CashAdvancePage() {
  const [advances, setAdvances] = useState<CashAdvance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Filters
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 1-12

  const [searchTerm, setSearchTerm] = useState("");
  const [filterMonth, setFilterMonth] = useState<string>("All"); // "All" or "1" to "12"
  const [filterYear, setFilterYear] = useState<string>(String(currentYear));
  const [filterStatus, setFilterStatus] = useState("All"); // "All", "OPEN", "SETTLED"

  // Form Data
  const [formData, setFormData] = useState({
    employeeId: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    note: "",
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Fetch Data
  useEffect(() => {
    // Ambil Karyawan
    const unsubEmp = onSnapshot(
      query(collection(db, "employees"), orderBy("name", "asc")),
      (snap) =>
        setEmployees(snap.docs.map((d) => ({ id: d.id, name: d.data().name })))
    );

    // Ambil Kasbon (Realtime)
    const unsubAdv = onSnapshot(
      query(collection(db, "cash_advances"), orderBy("date", "desc")),
      (snap) => {
        const data: any[] = [];
        snap.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
        setAdvances(data);
        setLoading(false);
      }
    );

    return () => {
      unsubEmp();
      unsubAdv();
    };
  }, []);

  // 2. FILTER LOGIC
  const filteredAdvances = advances.filter((item) => {
    // Filter Nama
    const matchSearch = item.employeeName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    // Filter Status
    const matchStatus = filterStatus === "All" || item.status === filterStatus;

    // Filter Tanggal (Parse YYYY-MM-DD)
    const dateObj = new Date(item.date);
    const itemMonth = dateObj.getMonth() + 1; // 1-12
    const itemYear = dateObj.getFullYear();

    const matchMonth =
      filterMonth === "All" || itemMonth.toString() === filterMonth;
    const matchYear =
      filterYear === "All" || itemYear.toString() === filterYear;

    return matchSearch && matchStatus && matchMonth && matchYear;
  });

  // Hitung Total (Berdasarkan Filter)
  // Jika filter status "OPEN", hitung total piutang. Jika "All", hitung total transaksi.
  const summaryTotal = filteredAdvances.reduce(
    (acc, curr) => acc + curr.amount,
    0
  );
  const totalOpenGlobal = advances
    .filter((a) => a.status === "OPEN")
    .reduce((acc, curr) => acc + curr.amount, 0);

  // 3. Actions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      showToast("Pilih karyawan dulu", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedEmp = employees.find((e) => e.id === formData.employeeId);
      await addDoc(collection(db, "cash_advances"), {
        employeeId: formData.employeeId,
        employeeName: selectedEmp?.name || "Unknown",
        amount: Number(formData.amount),
        date: formData.date,
        note: formData.note,
        status: "OPEN", // Default Belum Lunas
        createdAt: serverTimestamp(),
      });
      showToast("Kasbon berhasil dicatat!", "success");
      setIsModalOpen(false);
      setFormData({
        employeeId: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        note: "",
      });
    } catch (error) {
      showToast("Gagal menyimpan data", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus data kasbon ini?")) {
      await deleteDoc(doc(db, "cash_advances", id));
      showToast("Data dihapus", "success");
    }
  };

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  return (
    <div className="space-y-6 relative">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-24 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-right-10 fade-in duration-300 ${
            toast.type === "success"
              ? "bg-white border-green-500 text-green-700"
              : "bg-white border-red-500 text-red-700"
          }`}
        >
          <p className="font-bold text-sm">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midnight">Manajemen Kasbon</h1>
          <p className="text-slate-500">Catat dan pantau pinjaman karyawan.</p>
        </div>

        <div className="flex gap-3">
          {/* Summary Card Global */}
          <div className="bg-white px-5 py-2 rounded-xl border border-orange/30 shadow-sm flex flex-col items-end justify-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Total Piutang (Open)
            </p>
            <p className="text-xl font-bold text-orange">
              {formatRupiah(totalOpenGlobal)}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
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
            </svg>
            Input Kasbon
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center">
        {/* Search */}
        <div className="flex-1 w-full relative">
          <svg
            className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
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
          <input
            type="text"
            placeholder="Cari Nama Karyawan..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <select
            className="px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white min-w-[100px]"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            <option value="All">Semua Bulan</option>
            {months.map((m, i) => (
              <option key={i} value={i + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white"
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
          >
            <option value="All">Semua Tahun</option>
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>

          <select
            className="px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">Semua Status</option>
            <option value="OPEN">Belum Lunas</option>
            <option value="SETTLED">Sudah Lunas</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">
            Memuat data...
          </div>
        ) : filteredAdvances.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Data tidak ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Nama Karyawan</th>
                  <th className="px-6 py-4">Keterangan</th>
                  <th className="px-6 py-4">Nominal</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAdvances.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 font-bold text-midnight">
                      {item.employeeName}
                    </td>
                    <td className="px-6 py-4 text-slate-500 italic truncate max-w-xs">
                      "{item.note}"
                    </td>
                    <td className="px-6 py-4 font-mono font-medium text-slate-700">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="px-6 py-4">
                      {item.status === "OPEN" ? (
                        <span className="px-2 py-1 rounded-md bg-red-100 text-red-600 text-[10px] font-bold border border-red-200 uppercase tracking-wide">
                          Belum Lunas
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-md bg-green-100 text-green-600 text-[10px] font-bold border border-green-200 uppercase tracking-wide">
                          Lunas
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {/* Hanya Kasbon OPEN yang boleh dihapus manual, SETTLED berarti sudah masuk arsip Payroll */}
                      {item.status === "OPEN" ? (
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-slate-400 hover:text-red-500 p-2 rounded hover:bg-red-50 transition"
                          title="Hapus Data"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      ) : (
                        <span className="text-xs text-green-500 font-bold">
                          ✓
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {/* Footer Total Filtered */}
                <tr className="bg-slate-50 border-t border-slate-200">
                  <td
                    colSpan={3}
                    className="px-6 py-4 text-right font-bold text-slate-600"
                  >
                    Total (Sesuai Filter) :
                  </td>
                  <td className="px-6 py-4 font-bold text-midnight font-mono">
                    {formatRupiah(summaryTotal)}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL INPUT KASBON */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-midnight">
                Input Kasbon Baru
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-red-500"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Karyawan
                </label>
                <select
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none bg-white"
                  value={formData.employeeId}
                  onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                  }
                >
                  <option value="">-- Pilih Nama --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none font-mono text-lg"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  placeholder="Contoh: 500000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Keterangan
                </label>
                <textarea
                  required
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                  placeholder="Keperluan..."
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 bg-cyan text-white rounded-lg hover:bg-cyan/90 shadow-lg shadow-cyan/20 disabled:opacity-50"
                >
                  {isSubmitting ? "..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
