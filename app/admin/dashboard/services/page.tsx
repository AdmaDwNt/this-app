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
import jsPDF from "jspdf";

// Tipe Data Service
interface ServiceItem {
  id: string;
  notaId: string;
  entryDate: string;
  customerName: string;
  phone: string;
  device: string;
  problem: string;
  status: "Pending" | "Proses" | "Selesai" | "Batal";
  cost: number;
  technician: string;
  createdAt: any;
}

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  // State Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // State Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  // State Preview PDF
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    entryDate: new Date().toISOString().split("T")[0],
    customerName: "",
    phone: "",
    device: "",
    problem: "",
    technician: "Teknisi",
    cost: "",
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Fetch Data
  useEffect(() => {
    const q = query(collection(db, "services"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setServices(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. FILTER LOGIC
  const filteredServices = services.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    const matchSearch =
      (item.customerName || "").toLowerCase().includes(searchLower) ||
      (item.notaId || "").toLowerCase().includes(searchLower) ||
      (item.phone || "").includes(searchLower) ||
      (item.device || "").toLowerCase().includes(searchLower);

    const matchStatus = filterStatus === "All" || item.status === filterStatus;

    let matchDate = true;
    if (filterStartDate && filterEndDate) {
      matchDate =
        item.entryDate >= filterStartDate && item.entryDate <= filterEndDate;
    } else if (filterStartDate) {
      matchDate = item.entryDate >= filterStartDate;
    }

    return matchSearch && matchStatus && matchDate;
  });

  const generateNotaId = () => {
    const date = new Date();
    const str = `${date.getDate()}${date.getHours()}${date.getMinutes()}${date.getSeconds()}`;
    return `SRV-${str}`;
  };

  // 3. CRUD Functions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        entryDate: formData.entryDate,
        customerName: formData.customerName,
        phone: formData.phone,
        device: formData.device,
        problem: formData.problem,
        cost: Number(formData.cost),
        technician: formData.technician,
      };

      if (editingId) {
        await updateDoc(doc(db, "services", editingId), payload);
        showToast("Data service berhasil diperbarui!", "success");
      } else {
        await addDoc(collection(db, "services"), {
          ...payload,
          notaId: generateNotaId(),
          status: "Pending",
          createdAt: serverTimestamp(),
        });
        showToast("Service diterima!", "success");
      }
      handleCloseModal();
    } catch (error) {
      showToast("Gagal menyimpan.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit dengan Fallback Value (Mengatasi Error Uncontrolled Input)
  const handleEdit = (item: ServiceItem) => {
    setEditingId(item.id);
    setFormData({
      entryDate: item.entryDate || new Date().toISOString().split("T")[0],
      customerName: item.customerName || "",
      phone: item.phone || "",
      device: item.device || "",
      problem: item.problem || "",
      technician: item.technician || "Teknisi",
      cost: item.cost !== undefined ? String(item.cost) : "",
    });
    setIsModalOpen(true);
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, "services", id), { status: newStatus });
      showToast(`Status diubah: ${newStatus}`, "success");
    } catch (error) {
      showToast("Gagal update", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus data service ini selamanya?")) {
      await deleteDoc(doc(db, "services", id));
      showToast("Dihapus", "success");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      entryDate: new Date().toISOString().split("T")[0],
      customerName: "",
      phone: "",
      device: "",
      problem: "",
      technician: "Teknisi",
      cost: "",
    });
  };

  // --- PDF ENGINE ---
  const getImageData = (filename: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = window.location.origin + filename;
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } else {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
    });
  };

  const generateNotaPDF = async (
    srv: ServiceItem,
    mode: "preview" | "save"
  ) => {
    const doc = new jsPDF();
    const logoData = await getImageData("/logo.png");

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.rect(5, 5, 200, 138);
    doc.setFillColor(226, 232, 240);
    doc.rect(6, 6, 198, 35, "F");
    if (logoData) doc.addImage(logoData, "PNG", 12, 10, 22, 22);

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("CV. DIDIN JAYA", 40, 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text("Service Center & IT Solution", 40, 24);
    doc.text("Jl. Raya Kediri - Pare, Jawa Timur | WA: 0812-3456-7890", 40, 29);
    doc.text("www.djkomputer.com", 40, 34);

    doc.setDrawColor(0, 163, 255);
    doc.setLineWidth(1);
    doc.line(6, 41, 100, 41);
    doc.setDrawColor(255, 215, 0);
    doc.line(100, 41, 204, 41);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("TANDA TERIMA SERVICE", 105, 52, { align: "center" });

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(80, 56, 50, 8, 2, 2, "F");
    doc.setFontSize(10);
    doc.setTextColor(0, 163, 255);
    doc.text(`#${srv.notaId}`, 105, 61, { align: "center" });

    const startY = 72;
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(15, startY, 180, 22, 2, 2, "S");

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Pelanggan", 20, startY + 6);
    doc.text("WhatsApp", 110, startY + 6);
    doc.text("Tgl Masuk", 160, startY + 6);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.text(srv.customerName || "-", 20, startY + 13);
    doc.text(srv.phone || "-", 110, startY + 13);
    const dateFormatted = srv.entryDate
      ? new Date(srv.entryDate).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";
    doc.text(dateFormatted, 160, startY + 13);

    let y = 105;
    doc.setFillColor(241, 245, 249);
    doc.rect(15, y, 180, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("PERANGKAT / ITEM", 20, y + 5.5);
    doc.text("KELUHAN / KERUSAKAN", 100, y + 5.5);
    y += 10;

    doc.setFont("helvetica", "bold");
    doc.text(srv.device || "-", 20, y);
    doc.setFont("helvetica", "normal");
    const problemLines = doc.splitTextToSize(srv.problem || "-", 90);
    doc.text(problemLines, 100, y);

    y = 135;
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text("* Nota ini wajib dibawa saat pengambilan barang.", 20, 130);
    doc.text(
      "* Kerusakan lain yang ditemukan saat pengecekan akan dikonfirmasikan.",
      20,
      134
    );

    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "normal");
    doc.text("Admin Service,", 170, 125, { align: "center" });
    doc.text("( ................. )", 170, 140, { align: "center" });

    // FIX UTAMA UNTUK ERROR TYPESCRIPT (image_b037e2.png)
    if (mode === "save") {
      doc.save(`Nota_Service_${srv.notaId}.pdf`);
    } else {
      // Mengkonversi URL Object ke String agar sesuai tipe data state
      const blobURL = doc.output("bloburl");
      setPreviewUrl(String(blobURL));
    }
  };

  const handlePreview = (item: ServiceItem) => {
    setSelectedService(item);
    generateNotaPDF(item, "preview");
  };

  const handleClosePreview = () => {
    setPreviewUrl(null);
    setSelectedService(null);
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-24 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-right-10 fade-in ${
            toast.type === "success"
              ? "bg-white border-green-500 text-green-700"
              : "bg-white border-red-500 text-red-700"
          }`}
        >
          <p className="font-bold text-sm">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midnight">Service Center</h1>
          <p className="text-slate-500">
            Kelola antrian service dan cetak nota.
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
          Input Barang Masuk
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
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
            placeholder="Cari Nota / Nama / HP / Barang..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white min-w-[140px]"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">Semua Status</option>
          <option value="Pending">Menunggu</option>
          <option value="Proses">Pengerjaan</option>
          <option value="Selesai">Selesai</option>
          <option value="Batal">Dibatalkan</option>
        </select>
        <div className="flex items-center gap-2">
          <input
            type="date"
            className="px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm text-slate-600"
            value={filterStartDate}
            onChange={(e) => setFilterStartDate(e.target.value)}
          />
          <span className="text-slate-400">-</span>
          <input
            type="date"
            className="px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm text-slate-600"
            value={filterEndDate}
            onChange={(e) => setFilterEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">
            Memuat data...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Data tidak ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Pelanggan</th>
                  <th className="px-6 py-4">Perangkat</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServices.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-700">
                        {item.entryDate}
                      </p>
                      <p className="font-mono text-xs text-slate-400 font-bold">
                        {item.notaId}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-midnight">
                        {item.customerName}
                      </p>
                      <p className="text-xs text-slate-400">{item.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-700 font-medium">
                        {item.device}
                      </p>
                      <p className="text-xs text-slate-500 italic truncate max-w-[150px]">
                        {item.problem}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleUpdateStatus(item.id, e.target.value)
                        }
                        className={`text-xs font-bold px-2 py-1 rounded border-none cursor-pointer outline-none ${
                          item.status === "Pending"
                            ? "bg-red-100 text-red-600"
                            : ""
                        } ${
                          item.status === "Proses"
                            ? "bg-blue-100 text-blue-600"
                            : ""
                        } ${
                          item.status === "Selesai"
                            ? "bg-green-100 text-green-600"
                            : ""
                        } ${
                          item.status === "Batal"
                            ? "bg-slate-200 text-slate-600"
                            : ""
                        }`}
                      >
                        <option value="Pending">Menunggu</option>
                        <option value="Proses">Pengerjaan</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Batal">Dibatalkan</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handlePreview(item)}
                        className="text-slate-500 hover:text-midnight p-2 rounded hover:bg-slate-100"
                        title="Cetak Nota"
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
                            d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-cyan hover:text-blue-600 p-2 rounded hover:bg-cyan/10"
                        title="Edit Data"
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
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-400 hover:text-red-600 p-2 rounded hover:bg-red-50"
                        title="Hapus"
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL INPUT / EDIT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-midnight">
                {editingId ? "Edit Data Service" : "Input Barang Masuk"}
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
              {/* TANGGAL MASUK */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tanggal Masuk
                </label>
                <input
                  type="date"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                  value={formData.entryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, entryDate: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Pelanggan
                  </label>
                  <input
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                    value={formData.customerName || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, customerName: e.target.value })
                    }
                    placeholder="Nama..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    WhatsApp
                  </label>
                  <input
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="08..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Perangkat
                </label>
                <input
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                  value={formData.device || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, device: e.target.value })
                  }
                  placeholder="Laptop/CCTV..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Keluhan
                </label>
                <textarea
                  required
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                  value={formData.problem || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, problem: e.target.value })
                  }
                  placeholder="Kerusakan..."
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Estimasi Biaya
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                    value={formData.cost || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, cost: e.target.value })
                    }
                    placeholder="Opsional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Teknisi
                  </label>
                  <input
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                    value={formData.technician || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, technician: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 bg-cyan text-white rounded-lg hover:bg-cyan/90 shadow-lg shadow-cyan/20 disabled:opacity-50"
                >
                  {isSubmitting
                    ? "..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "Terima Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW NOTA */}
      {previewUrl && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-800 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
            <div className="bg-slate-900 p-4 flex justify-between items-center border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-cyan rounded flex items-center justify-center text-white font-bold text-xs">
                  PDF
                </div>
                <span className="text-white font-bold">
                  Preview Nota - {selectedService?.notaId}
                </span>
              </div>
              <button
                onClick={handleClosePreview}
                className="bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-600 transition flex items-center gap-2"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Tutup
              </button>
            </div>
            <div className="flex-1 bg-slate-500/50 p-4 overflow-hidden relative flex items-center justify-center">
              <iframe
                src={previewUrl}
                className="w-full h-full rounded-lg shadow-2xl bg-white"
                title="Nota Preview"
              />
            </div>
            <div className="bg-slate-900 p-4 flex justify-end gap-3 border-t border-slate-700">
              <button
                onClick={handleClosePreview}
                className="px-6 py-2 text-slate-300 hover:text-white transition"
              >
                Batal
              </button>
              <button
                onClick={() =>
                  selectedService && generateNotaPDF(selectedService, "save")
                }
                className="px-6 py-2 bg-cyan text-white font-bold rounded-lg hover:bg-cyan/90 shadow-lg shadow-cyan/20 flex items-center gap-2"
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
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download Nota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
