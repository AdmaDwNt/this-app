export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hanya merender children (halaman login/dashboard) tanpa tambahan menu apa-apa */}
      {children}
    </div>
  );
}
