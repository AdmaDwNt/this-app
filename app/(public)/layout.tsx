import Navbar from "@/app/(public)/Navbar";
import Footer from "@/app/(public)/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-50 overflow-x-hidden">
      {/* Navbar Fixed */}
      <Navbar />

      {/* Main Content: Wajib w-full agar Hero Section tidak terpotong */}
      <main className="flex-1 w-full relative">{children}</main>

      {/* Footer Otomatis muncul di semua halaman publik */}
      <Footer />
    </div>
  );
}
