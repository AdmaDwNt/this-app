"use client";

import { useState, useEffect, useRef } from "react";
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

// Tipe Data
interface Product {
  id: string;
  name: string;
  type: "Barang" | "Jasa";
  category: string;
  price: number;
  stock: number;
  image: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // State Modals & Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // State Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Form Data
  const [formData, setFormData] = useState({
    name: "",
    type: "Barang",
    category: "",
    price: "",
    stock: "",
    image: "",
  });

  // State untuk Custom Dropdown Kategori
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const categoryWrapperRef = useRef<HTMLDivElement>(null);

  // Daftar Kategori Standar (Bisa ditambah manual via input)
  const defaultCategories = [
    "CCTV",
    "Fingerprint",
    "Running Text",
    "Monitor",
    "Sparepart",
    "Aksesories Komputer",
    "Networking", // Barang
    "Instalasi",
    "Maintenance",
    "Pembuatan Website",
    "Pembuatan Aplikasi",
    "Service Hardware", // Jasa
  ];

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Fetch Data
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() }));
      setProducts(data);
      setLoading(false);
    });

    // Event listener untuk menutup dropdown saat klik di luar
    function handleClickOutside(event: any) {
      if (
        categoryWrapperRef.current &&
        !categoryWrapperRef.current.contains(event.target)
      ) {
        setShowCategoryDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      unsubscribe();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 2. Filter Logic
  const filteredProducts = products.filter((item) => {
    const matchName =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = filterType === "All" || item.type === filterType;
    return matchName && matchType;
  });

  const totalAssetValue = filteredProducts
    .filter((p) => p.type === "Barang")
    .reduce((acc, curr) => acc + curr.price * curr.stock, 0);

  // 3. CRUD Functions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const isService = formData.type === "Jasa";
      const payload = {
        name: formData.name,
        type: formData.type,
        category: formData.category,
        price: Number(formData.price),
        stock: isService ? 0 : Number(formData.stock),
        image: formData.image || "https://placehold.co/400x400?text=No+Image",
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), payload);
        showToast("Data diperbarui!", "success");
      } else {
        await addDoc(collection(db, "products"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast("Data ditambahkan!", "success");
      }
      handleCloseModal();
    } catch (error) {
      showToast("Gagal menyimpan.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus data ini?")) {
      await deleteDoc(doc(db, "products", id));
      showToast("Data dihapus.", "success");
    }
  };

  const handleEdit = (item: Product) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      type: item.type as string,
      category: item.category,
      price: String(item.price),
      stock: String(item.stock),
      image: item.image,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      name: "",
      type: "Barang",
      category: "",
      price: "",
      stock: "",
      image: "",
    });
    setShowCategoryDropdown(false);
  };

  // --- PDF REPORT ---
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

  const generateReport = async () => {
    const doc = new jsPDF();
    const logoData = await getImageData("/logo.png");

    doc.setFillColor(226, 232, 240);
    doc.rect(5, 5, 200, 35, "F");
    if (logoData) doc.addImage(logoData, "PNG", 10, 8, 20, 20);

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("DAFTAR PRODUK & JASA", 35, 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Dicetak: ${new Date().toLocaleDateString("id-ID")}`, 35, 24);

    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Aset Fisik: ${formatRupiah(totalAssetValue)}`, 195, 18, {
      align: "right",
    });

    let y = 50;
    doc.setFillColor(241, 245, 249);
    doc.rect(10, y - 6, 190, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("ITEM / LAYANAN", 15, y);
    doc.text("TIPE", 90, y);
    doc.text("HARGA", 130, y, { align: "right" });
    doc.text("STOK", 150, y, { align: "center" });
    doc.text("SUBTOTAL", 195, y, { align: "right" });
    y += 8;

    doc.setFont("helvetica", "normal");
    filteredProducts.forEach((p) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const subtotal = p.type === "Barang" ? p.price * p.stock : 0;

      doc.text(p.name.substring(0, 35), 15, y);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(p.category, 15, y + 4);
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);

      doc.text(p.type, 90, y);
      doc.text(formatRupiah(p.price), 130, y, { align: "right" });

      if (p.type === "Jasa") {
        doc.text("-", 150, y, { align: "center" });
        doc.text("-", 195, y, { align: "right" });
      } else {
        if (p.stock <= 5) doc.setTextColor(220, 38, 38);
        doc.text(String(p.stock), 150, y, { align: "center" });
        doc.setTextColor(15, 23, 42);
        doc.text(formatRupiah(subtotal), 195, y, { align: "right" });
      }
      doc.setDrawColor(241, 245, 249);
      doc.line(10, y + 6, 200, y + 6);
      y += 10;
    });

    doc.save(`Katalog_Produk_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  // Helper untuk filter dropdown list
  const filteredDropdown = defaultCategories.filter((cat) =>
    cat.toLowerCase().includes(formData.category.toLowerCase())
  );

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
          {toast.type === "success" ? (
            <div className="p-1 bg-green-100 rounded-full">✓</div>
          ) : (
            <div className="p-1 bg-red-100 rounded-full">✕</div>
          )}
          <div>
            <p className="font-bold text-sm">
              {toast.type === "success" ? "Sukses" : "Gagal"}
            </p>
            <p className="text-xs opacity-90">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midnight">Produk & Layanan</h1>
          <p className="text-slate-500">
            Database barang fisik dan jasa service.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-5 py-2 rounded-xl border border-cyan/30 shadow-sm flex flex-col items-end justify-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Aset Barang Fisik
            </p>
            <p className="text-xl font-bold text-cyan">
              {formatRupiah(totalAssetValue)}
            </p>
          </div>
          <button
            onClick={generateReport}
            className="bg-slate-800 text-white px-4 py-2 rounded-xl hover:bg-slate-900 flex items-center gap-2 text-sm"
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
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Laporan
          </button>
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
            Tambah Data
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4">
        <div className="flex-1 relative">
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
            placeholder="Cari nama barang atau kategori..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan outline-none text-sm bg-white"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="All">Semua Tipe</option>
          <option value="Barang">Barang Fisik</option>
          <option value="Jasa">Jasa / Layanan</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">
            Memuat data...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Data tidak ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4">Nama Item</th>
                  <th className="px-6 py-4">Tipe & Kategori</th>
                  <th className="px-6 py-4 text-right">Harga</th>
                  <th className="px-6 py-4 text-center">Stok</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors group"
                  >
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) =>
                            (e.currentTarget.src =
                              "https://placehold.co/100x100?text=IMG")
                          }
                        />
                      </div>
                      <span className="font-bold text-midnight">
                        {item.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                            item.type === "Jasa"
                              ? "bg-purple-100 text-purple-600"
                              : "bg-blue-100 text-blue-600"
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-xs text-slate-500">
                          {item.category}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-700">
                      {formatRupiah(item.price)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.type === "Jasa" ? (
                        <span className="text-slate-400 text-xs italic">
                          ∞ Layanan
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            item.stock <= 5
                              ? "bg-red-100 text-red-600 animate-pulse"
                              : "bg-green-100 text-green-600"
                          }`}
                        >
                          {item.stock} Unit
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-cyan hover:text-blue-600 border border-cyan/20 px-2 py-1 rounded text-xs font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-500 hover:text-red-700 border border-red-200 px-2 py-1 rounded text-xs font-medium"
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-visible animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-midnight">
                {editingId ? "Edit Data" : "Tambah Baru"}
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
              {/* Pilihan Tipe */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Jenis Item
                </label>
                <div className="flex gap-4">
                  <label
                    className={`flex-1 cursor-pointer border rounded-lg p-3 flex items-center justify-center gap-2 transition ${
                      formData.type === "Barang"
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="type"
                      value="Barang"
                      checked={formData.type === "Barang"}
                      onChange={() =>
                        setFormData({ ...formData, type: "Barang" })
                      }
                      className="hidden"
                    />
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
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                    <span className="font-bold text-sm">Barang Fisik</span>
                  </label>
                  <label
                    className={`flex-1 cursor-pointer border rounded-lg p-3 flex items-center justify-center gap-2 transition ${
                      formData.type === "Jasa"
                        ? "bg-purple-50 border-purple-500 text-purple-700"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="type"
                      value="Jasa"
                      checked={formData.type === "Jasa"}
                      onChange={() =>
                        setFormData({ ...formData, type: "Jasa" })
                      }
                      className="hidden"
                    />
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
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                    </svg>
                    <span className="font-bold text-sm">Jasa / Layanan</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nama {formData.type === "Barang" ? "Produk" : "Layanan"}
                </label>
                <input
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder={
                    formData.type === "Barang"
                      ? "Contoh: CCTV Hikvision 2MP"
                      : "Contoh: Jasa Instalasi CCTV per Titik"
                  }
                />
              </div>

              {/* CUSTOM COMBOBOX KATEGORI */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative" ref={categoryWrapperRef}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Kategori
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan bg-white"
                      value={formData.category}
                      onChange={(e) => {
                        setFormData({ ...formData, category: e.target.value });
                        setShowCategoryDropdown(true);
                      }}
                      onFocus={() => setShowCategoryDropdown(true)}
                      placeholder="Pilih atau Ketik..."
                    />
                    {/* Icon Chevron */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <svg
                        className={`w-4 h-4 transition-transform ${
                          showCategoryDropdown ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Dropdown Menu Custom */}
                  {showCategoryDropdown && (
                    <div className="absolute z-50 mt-1 w-full bg-white rounded-lg shadow-xl border border-slate-100 max-h-48 overflow-y-auto animate-in fade-in zoom-in-95">
                      {filteredDropdown.length > 0 ? (
                        filteredDropdown.map((cat, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              setFormData({ ...formData, category: cat });
                              setShowCategoryDropdown(false);
                            }}
                            className="px-4 py-2 hover:bg-cyan/5 text-sm text-slate-700 cursor-pointer flex items-center gap-2 transition-colors border-b border-slate-50 last:border-none"
                          >
                            <svg
                              className="w-3 h-3 text-cyan"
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
                            {cat}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-slate-400 italic text-center bg-slate-50">
                          Tekan enter untuk membuat kategori baru: <br />
                          <span className="font-bold text-cyan">
                            "{formData.category}"
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* STOK */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Stok Awal
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    disabled={formData.type === "Jasa"}
                    className={`w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan ${
                      formData.type === "Jasa"
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : ""
                    }`}
                    value={formData.type === "Jasa" ? 0 : formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Harga {formData.type === "Jasa" ? "Jasa" : "Jual"} (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Link Gambar
                </label>
                <input
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-cyan text-xs"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  placeholder="https://..."
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  *Kosongkan untuk gambar default
                </p>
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
