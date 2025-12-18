"use client";

import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import jsPDF from "jspdf";

// Konfigurasi Awal
const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_MONTH = new Date().getMonth() + 1;

export default function PayrollPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [cashAdvances, setCashAdvances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // State Filter Periode
  const [selectedMonth, setSelectedMonth] = useState<number>(CURRENT_MONTH);
  const [selectedYear, setSelectedYear] = useState<number>(CURRENT_YEAR);

  // State Hari Kerja (Editable)
  const [workingDays, setWorkingDays] = useState<{ [key: string]: number }>({});

  // Modals & Toast
  const [selectedSlip, setSelectedSlip] = useState<any | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- LOGIC 1: AUTO HITUNG HARI KERJA ---
  const calculateAutoDays = (year: number, month: number) => {
    const now = new Date();
    const isCurrentMonth =
      now.getFullYear() === year && now.getMonth() + 1 === month;

    // Jika bulan ini: hitung sampai hari ini. Jika bulan lalu: hitung sampai akhir bulan.
    const endDate = isCurrentMonth
      ? now.getDate()
      : new Date(year, month, 0).getDate();

    let count = 0;
    // Loop dari tanggal 1 sampai endDate
    for (let d = 1; d <= endDate; d++) {
      const dayOfWeek = new Date(year, month - 1, d).getDay();
      // Asumsi: Masuk Senin (1) - Sabtu (6). Minggu (0) Libur.
      if (dayOfWeek !== 0) {
        count++;
      }
    }
    return count;
  };

  // --- LOGIC 2: FETCH DATA & APPLY AUTO DAYS ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Ambil Karyawan
        const empSnap = await getDocs(collection(db, "employees"));
        const empData = empSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        // Ambil Kasbon (Hanya yang OPEN)
        const advQuery = query(
          collection(db, "cash_advances"),
          where("status", "==", "OPEN")
        );
        const advSnap = await getDocs(advQuery);
        const advData = advSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        setEmployees(empData);
        setCashAdvances(advData);

        // Hitung Hari Kerja Otomatis berdasarkan Filter
        const autoDays = calculateAutoDays(selectedYear, selectedMonth);
        const initialDays: any = {};
        empData.forEach((e: any) => {
          // Default ke auto calculation, user bisa edit nanti
          initialDays[e.id] = autoDays;
        });
        setWorkingDays(initialDays);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedMonth, selectedYear]); // Re-fetch/Re-calc jika filter berubah

  // Helper Calculation
  const getEmployeeDebt = (empId: string) => {
    return cashAdvances
      .filter((adv: any) => adv.employeeId === empId)
      .reduce((total, curr) => total + Number(curr.amount || 0), 0);
  };

  const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const getPeriodName = () => {
    const date = new Date(selectedYear, selectedMonth - 1, 1);
    return date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  };

  const terbilang = (angka: number): string => {
    const bil = [
      "",
      "Satu",
      "Dua",
      "Tiga",
      "Empat",
      "Lima",
      "Enam",
      "Tujuh",
      "Delapan",
      "Sembilan",
      "Sepuluh",
      "Sebelas",
    ];
    let temp = "";
    if (angka < 12) temp = " " + bil[angka];
    else if (angka < 20) temp = terbilang(angka - 10) + " Belas";
    else if (angka < 100)
      temp =
        terbilang(Math.floor(angka / 10)) + " Puluh" + terbilang(angka % 10);
    else if (angka < 200) temp = " Seratus" + terbilang(angka - 100);
    else if (angka < 1000)
      temp =
        terbilang(Math.floor(angka / 100)) + " Ratus" + terbilang(angka % 100);
    else if (angka < 2000) temp = " Seribu" + terbilang(angka - 1000);
    else if (angka < 1000000)
      temp =
        terbilang(Math.floor(angka / 1000)) + " Ribu" + terbilang(angka % 1000);
    else if (angka < 1000000000)
      temp =
        terbilang(Math.floor(angka / 1000000)) +
        " Juta" +
        terbilang(angka % 1000000);
    return temp;
  };

  // --- PDF GENERATOR ---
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

  const generatePDF = async (mode: "save" | "preview") => {
    if (!selectedSlip) return;
    const doc = new jsPDF();
    const { employee, details } = selectedSlip;
    const [logoData, ttdData] = await Promise.all([
      getImageData("/logo.png"),
      getImageData("/ttd.png"),
    ]);

    // Header
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.rect(5, 5, 200, 287);
    doc.setFillColor(226, 232, 240);
    doc.rect(6, 6, 198, 40, "F");
    if (logoData) doc.addImage(logoData, "PNG", 12, 12, 22, 22);

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("CV. DIDIN JAYA", 40, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(
      "IT Solution, CCTV Security System & Software Development",
      40,
      26
    );
    doc.text("Jl. Raya Kediri - Pare, Jawa Timur | +62 812-3456-7890", 40, 31);
    doc.text("www.djkomputer.com | admin@didinjaya.com", 40, 36);

    doc.setLineWidth(1);
    doc.setDrawColor(0, 163, 255);
    doc.line(6, 46, 100, 46);
    doc.setDrawColor(255, 215, 0);
    doc.line(100, 46, 204, 46);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("SLIP GAJI KARYAWAN", 105, 60, { align: "center" });

    // Badge Period (Uses Filtered Period)
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(80, 65, 50, 8, 2, 2, "F");
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(details.period.toUpperCase(), 105, 70, { align: "center" });

    // Employee Box
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(15, 80, 180, 25, 2, 2, "S");
    const startY = 90;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("Nama", 20, startY);
    doc.text("Jabatan", 20, startY + 7);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(`:  ${employee.name}`, 45, startY);
    doc.text(`:  ${employee.position}`, 45, startY + 7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text("ID Pegawai", 120, startY);
    doc.text("Tgl Cetak", 120, startY + 7);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(`:  ${employee.id.substring(0, 6).toUpperCase()}`, 145, startY);
    doc.text(`:  ${new Date().toLocaleDateString("id-ID")}`, 145, startY + 7);

    // Table Content
    let y = 115;
    doc.setFillColor(241, 245, 249);
    doc.rect(15, y, 180, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text("KETERANGAN", 20, y + 5.5);
    doc.text("JUMLAH (RP)", 190, y + 5.5, { align: "right" });
    y += 15;

    // A. Penerimaan
    doc.setFont("helvetica", "bold");
    doc.text("A. PENDAPATAN", 15, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("Gaji Pokok", 20, y);
    doc.setTextColor(15, 23, 42);
    doc.text(formatRupiah(details.baseSalary), 190, y, { align: "right" });
    y += 7;
    doc.setTextColor(71, 85, 105);
    doc.text(`Tunjangan Kehadiran (${details.workingDays} Hari)`, 20, y);
    doc.setTextColor(15, 23, 42);
    doc.text(formatRupiah(details.totalAllowance), 190, y, { align: "right" });
    y += 7;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, y, 190, y);
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.text("Total Pendapatan", 20, y);
    doc.text(formatRupiah(details.grossSalary), 190, y, { align: "right" });
    y += 12;

    // B. Potongan
    doc.setFillColor(254, 242, 242);
    doc.rect(15, y, 180, 8, "F");
    doc.setTextColor(185, 28, 28);
    doc.text("B. POTONGAN", 20, y + 5.5);
    y += 12;
    doc.setTextColor(15, 23, 42);
    if (details.totalDebt > 0) {
      details.advances.forEach((adv: any) => {
        doc.setFont("helvetica", "normal");
        doc.text(`Kasbon tgl ${adv.date}`, 20, y);
        doc.setTextColor(220, 38, 38);
        doc.text(`-${formatRupiah(adv.amount)}`, 190, y, { align: "right" });
        doc.setTextColor(15, 23, 42);
        y += 7;
      });
      doc.setDrawColor(200, 200, 200);
      doc.line(20, y, 190, y);
      y += 6;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(185, 28, 28);
      doc.text("Total Potongan", 20, y);
      doc.text(`-${formatRupiah(details.totalDebt)}`, 190, y, {
        align: "right",
      });
    } else {
      doc.setFont("helvetica", "italic");
      doc.setTextColor(148, 163, 184);
      doc.text("- Tidak ada potongan -", 20, y);
    }

    // Grand Total
    y += 15;
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(251, 191, 36);
    doc.roundedRect(15, y, 180, 20, 2, 2, "FD");
    doc.setTextColor(180, 83, 9);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("TAKE HOME PAY (GAJI BERSIH)", 25, y + 11);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.text(formatRupiah(details.netSalary), 185, y + 12, { align: "right" });

    // Terbilang
    y += 28;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 116, 139);
    const textTerbilang = terbilang(details.netSalary) + " Rupiah";
    doc.text(`Terbilang: #${textTerbilang} #`, 15, y);

    // Signature
    y += 20;
    const dateStr = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const signX = 140;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(`Kediri, ${dateStr}`, signX, y);
    doc.text("Direktur Utama,", signX, y + 6);
    if (ttdData) {
      doc.addImage(ttdData, "PNG", signX, y + 8, 35, 20);
      y += 28;
    } else {
      y += 30;
    }
    doc.setFont("helvetica", "bold");
    doc.text("Didin Sunariyanto, S.Kom", signX, y);
    const textWidth = doc.getTextWidth("Didin Sunariyanto, S.Kom");
    doc.setLineWidth(0.5);
    doc.setDrawColor(15, 23, 42);
    doc.line(signX, y + 1, signX + textWidth, y + 1);

    if (mode === "save") {
      doc.save(
        `Slip_Gaji_${employee.name.replace(/\s/g, "_")}_${details.period}.pdf`
      );
    } else {
      setPreviewUrl(String(doc.output("bloburl")));
    }
  };

  // Logic Hitung
  const calculateSalary = (emp: any) => {
    const salary = Number(emp.salary || 0);
    const allowancePerDay = Number(emp.allowance || 0);
    const days = Number(workingDays[emp.id] || 0);
    const debt = getEmployeeDebt(emp.id);
    const totalAllowance = allowancePerDay * days;
    const netSalary = salary + totalAllowance - debt;
    return { salary, allowancePerDay, days, totalAllowance, debt, netSalary };
  };

  const handleGenerateSlip = (emp: any) => {
    const calc = calculateSalary(emp);
    setSelectedSlip({
      employee: emp,
      details: {
        period: getPeriodName(), // Menggunakan periode dari filter
        workingDays: calc.days,
        baseSalary: calc.salary,
        allowancePerDay: calc.allowancePerDay,
        totalAllowance: calc.totalAllowance,
        totalDebt: calc.debt,
        grossSalary: calc.salary + calc.totalAllowance,
        netSalary: calc.netSalary,
        advances: cashAdvances.filter((a: any) => a.employeeId === emp.id),
      },
    });
  };

  const handleConfirmPayment = async () => {
    if (!selectedSlip) return;
    setProcessing(true);
    try {
      const batch = writeBatch(db);
      const payrollRef = await addDoc(collection(db, "payrolls"), {
        employeeId: selectedSlip.employee.id,
        employeeName: selectedSlip.employee.name,
        period: selectedSlip.details.period,
        issuedDate: serverTimestamp(),
        financials: selectedSlip.details,
        status: "PAID",
      });
      selectedSlip.details.advances.forEach((adv: any) => {
        const advRef = doc(db, "cash_advances", adv.id);
        batch.update(advRef, {
          status: "SETTLED",
          settledInPayrollId: payrollRef.id,
        });
      });
      await batch.commit();

      await generatePDF("save"); // Auto Download

      showToast("Gaji diproses & Slip didownload!", "success");
      setSelectedSlip(null);
      // Data akan re-fetch otomatis karena update DB
    } catch (error) {
      console.error(error);
      showToast("Gagal memproses transaksi.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleClosePreview = () => {
    setPreviewUrl(null);
    setSelectedSlip(null);
  };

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

      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midnight">
            Payroll Generator
          </h1>
          <p className="text-slate-500">
            Hitung gaji bersih otomatis (Gaji + Tunjangan - Kasbon).
          </p>
        </div>

        {/* FILTER PERIODE */}
        <div className="flex gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-bold text-midnight outline-none focus:ring-2 focus:ring-cyan"
          >
            {[...Array(12)].map((_, i) => (
              <option key={i} value={i + 1}>
                {new Date(0, i).toLocaleString("id-ID", { month: "long" })}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-bold text-midnight outline-none focus:ring-2 focus:ring-cyan"
          >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 animate-pulse">
            Menghitung hari kerja otomatis...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <tr>
                  <th className="px-6 py-4">Karyawan</th>
                  <th className="px-6 py-4">Gaji Pokok</th>
                  <th className="px-6 py-4 w-32">Hari Masuk</th>
                  <th className="px-6 py-4">Tunjangan</th>
                  <th className="px-6 py-4">Potongan Kasbon</th>
                  <th className="px-6 py-4">Estimasi Terima</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => {
                  const calc = calculateSalary(emp);
                  return (
                    <tr
                      key={emp.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold text-midnight">{emp.name}</p>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            emp.position === "Manager"
                              ? "bg-purple-100 text-purple-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {emp.position}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatRupiah(calc.salary)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="31"
                            className="w-16 px-2 py-1 border border-slate-300 rounded text-center focus:ring-2 focus:ring-cyan outline-none font-bold text-midnight"
                            value={workingDays[emp.id] ?? 0}
                            onChange={(e) =>
                              setWorkingDays({
                                ...workingDays,
                                [emp.id]: Number(e.target.value),
                              })
                            }
                          />
                          <span className="text-xs text-slate-400">hari</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-green-600 font-medium text-xs">
                        +{formatRupiah(calc.totalAllowance)}
                        <br />
                        <span className="text-slate-400">
                          (@ {formatRupiah(calc.allowancePerDay)})
                        </span>
                      </td>
                      <td className="px-6 py-4 text-red-500 font-medium">
                        {calc.debt > 0 ? `-${formatRupiah(calc.debt)}` : "-"}
                      </td>
                      <td className="px-6 py-4 font-bold text-midnight text-base bg-slate-50/50">
                        {formatRupiah(calc.netSalary)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleGenerateSlip(emp)}
                          className="btn-primary text-xs px-4 py-2 shadow-sm hover:shadow-md"
                        >
                          Proses Gaji
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: KONFIRMASI RINGKASAN */}
      {selectedSlip && !previewUrl && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-midnight p-6 text-center relative overflow-hidden">
              <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-cyan/10 rotate-12 blur-3xl rounded-full pointer-events-none"></div>
              <h2 className="text-white text-xl font-bold relative z-10">
                KONFIRMASI SLIP GAJI
              </h2>
              <p className="text-cyan text-sm font-medium relative z-10 uppercase">
                {selectedSlip.employee.name} — {selectedSlip.details.period}
              </p>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-500">Gaji Pokok</span>
                <span className="font-medium text-midnight">
                  {formatRupiah(selectedSlip.details.baseSalary)}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-500">
                  Tunjangan ({selectedSlip.details.workingDays} hari)
                </span>
                <span className="font-medium text-green-600">
                  +{formatRupiah(selectedSlip.details.totalAllowance)}
                </span>
              </div>
              {selectedSlip.details.totalDebt > 0 && (
                <div className="bg-red-50 p-3 rounded-lg border border-red-100 mt-2">
                  <p className="text-xs font-bold text-red-500 mb-1 uppercase tracking-wider">
                    Potongan Kasbon
                  </p>
                  {selectedSlip.details.advances.map(
                    (adv: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex justify-between text-xs text-red-700 mb-1"
                      >
                        <span>
                          {adv.date} ({adv.note})
                        </span>
                        <span>-{formatRupiah(Number(adv.amount))}</span>
                      </div>
                    )
                  )}
                  <div className="border-t border-red-200 mt-2 pt-1 flex justify-between font-bold text-red-600">
                    <span>Total Potongan</span>
                    <span>-{formatRupiah(selectedSlip.details.totalDebt)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4">
                <span className="font-bold text-slate-700 text-lg">
                  TAKE HOME PAY
                </span>
                <span className="font-bold text-2xl text-midnight">
                  {formatRupiah(selectedSlip.details.netSalary)}
                </span>
              </div>
            </div>

            <div className="p-6 bg-slate-50 flex gap-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedSlip(null)}
                className="flex-1 py-3 border border-slate-300 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Batal
              </button>

              {/* TOMBOL PREVIEW (MATA) */}
              <button
                onClick={() => generatePDF("preview")}
                className="px-4 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition flex items-center justify-center gap-2 group"
                title="Lihat Preview PDF"
              >
                <svg
                  className="w-5 h-5 group-hover:scale-110 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </button>

              <button
                onClick={handleConfirmPayment}
                disabled={processing}
                className="flex-1 py-3 bg-cyan text-white rounded-xl font-bold hover:bg-cyan/90 shadow-lg shadow-cyan/20 disabled:opacity-50 transition"
              >
                {processing ? "Memproses..." : "Konfirmasi & Bayar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PREVIEW PDF */}
      {previewUrl && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-800 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
            <div className="bg-slate-900 p-4 flex justify-between items-center border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center text-white font-bold text-xs">
                  PDF
                </div>
                <span className="text-white font-bold">
                  Preview Slip Gaji - {selectedSlip?.employee.name}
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
                Tutup Preview
              </button>
            </div>

            <div className="flex-1 bg-slate-500/50 p-4 overflow-hidden relative flex items-center justify-center">
              <iframe
                src={previewUrl}
                className="w-full h-full rounded-lg shadow-2xl bg-white"
                title="PDF Preview"
              />
            </div>

            <div className="bg-slate-900 p-4 flex justify-end gap-3 border-t border-slate-700">
              <button
                onClick={handleClosePreview}
                className="px-6 py-2 text-slate-300 hover:text-white transition"
              >
                Kembali
              </button>
              <button
                onClick={handleConfirmPayment}
                disabled={processing}
                className="px-6 py-2 bg-cyan text-white font-bold rounded-lg hover:bg-cyan/90 shadow-lg shadow-cyan/20 flex items-center gap-2"
              >
                {processing ? (
                  "Memproses..."
                ) : (
                  <>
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
                    Bayar & Cetak Sekarang
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
