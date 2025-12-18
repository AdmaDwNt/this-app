"use client";

import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Tipe Data Karyawan
interface Employee {
  id: string;
  name: string;
  position: string;
  phone: string;
  salary: number;
  allowance: number;
  joinedAt: any;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // State Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // State Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPosition, setFilterPosition] = useState("All");

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    position: "Teknisi",
    phone: "",
    salary: "",
    allowance: "",
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Fetch Data
  useEffect(() => {
    const q = query(collection(db, "employees"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setEmployees(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. FILTER LOGIC
  const filteredEmployees = employees.filter((emp) => {
    // Search by Name or Phone
    const matchSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.phone || "").includes(searchTerm);

    // Filter by Position
    const matchPos =
      filterPosition === "All" || emp.position === filterPosition;

    return matchSearch && matchPos;
  });

  // Hitung Total Beban Gaji (Gaji Pokok Total)
  const totalBaseSalary = filteredEmployees.reduce(
    (acc, curr) => acc + Number(curr.salary || 0),
    0
  );

  // 3. CRUD Functions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        position: formData.position,
        phone: formData.phone,
        salary: Number(formData.salary),
        allowance: Number(formData.allowance),
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "employees", editingId), payload);
        showToast("Data karyawan diperbarui!", "success");
      } else {
        await addDoc(collection(db, "employees"), {
          ...payload,
          joinedAt: serverTimestamp(),
        });
        showToast("Karyawan baru ditambahkan!", "success");
      }
      handleCloseModal();
    } catch (error) {
      showToast("Gagal menyimpan.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setFormData({
      name: emp.name || "",
      position: emp.position || "Teknisi",
      phone: emp.phone || "",
      salary: emp.salary ? String(emp.salary) : "",
      allowance: emp.allowance ? String(emp.allowance) : "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (
      confirm(
        "Hapus data karyawan ini? Data yang dihapus tidak bisa dikembalikan."
      )
    ) {
      await deleteDoc(doc(db, "employees", id));
      showToast("Data dihapus.", "success");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      name: "",
      position: "Teknisi",
      phone: "",
      salary: "",
      allowance: "",
    });
  };

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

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

      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midnight">Data Karyawan</h1>
          <p className="text-slate-500">
            Kelola data staff, teknisi, dan admin.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-5 py-2 rounded-xl border border-purple-200 shadow-sm flex flex-col items-end justify-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Total Beban Gaji
            </p>
            <p className="text-xl font-bold text-purple-600">
              {formatRupiah(totalBaseSalary)}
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
            Tambah Karyawan
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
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
            placeholder="Cari Nama / WhatsApp..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Position Filter */}
        <select
          className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white min-w-[150px]"
          value={filterPosition}
          onChange={(e) => setFilterPosition(e.target.value)}
        >
          <option value="All">Semua Posisi</option>
          <option value="Teknisi">Teknisi</option>
          <option value="Admin">Admin</option>
          <option value="Sales">Sales</option>
          <option value="Manager">Manager</option>
          <option value="Staff">Staff</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">
            Memuat data karyawan...
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Data tidak ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4">Nama Lengkap</th>
                  <th className="px-6 py-4">Posisi</th>
                  <th className="px-6 py-4">Kontak</th>
                  <th className="px-6 py-4">Gaji Pokok</th>
                  <th className="px-6 py-4">Tunjangan</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-slate-50 transition-colors group"
                  >
                    <td className="px-6 py-4 font-medium text-midnight">
                      {emp.name}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-bold border ${
                          emp.position === "Manager"
                            ? "bg-purple-50 text-purple-600 border-purple-100"
                            : emp.position === "Teknisi"
                            ? "bg-blue-50 text-blue-600 border-blue-100"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        {emp.position}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {emp.phone || "-"}
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-mono">
                      {formatRupiah(emp.salary)}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {formatRupiah(emp.allowance)}{" "}
                      <span className="text-slate-400">/hari</span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(emp)}
                        className="text-cyan hover:text-blue-600 font-medium text-xs border border-cyan/20 px-3 py-1 rounded hover:bg-cyan/10 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id)}
                        className="text-red-500 hover:text-red-700 font-medium text-xs border border-red-200 px-3 py-1 rounded hover:bg-red-50 transition"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-midnight">
                {editingId ? "Edit Karyawan" : "Tambah Karyawan"}
              </h3>
              <button
                onClick={handleCloseModal}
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
                  Nama Lengkap
                </label>
                <input
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Nama..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Posisi
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none bg-white"
                    value={formData.position}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                  >
                    <option value="Teknisi">Teknisi</option>
                    <option value="Admin">Admin</option>
                    <option value="Sales">Sales</option>
                    <option value="Manager">Manager</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    WhatsApp
                  </label>
                  <input
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="08..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Gaji Pokok (Bulanan)
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                    value={formData.salary}
                    onChange={(e) =>
                      setFormData({ ...formData, salary: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tunjangan (Harian)
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan outline-none"
                    value={formData.allowance}
                    onChange={(e) =>
                      setFormData({ ...formData, allowance: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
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
