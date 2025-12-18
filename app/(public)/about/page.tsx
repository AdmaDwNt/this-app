import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="pt-32 pb-20">
      {/* HEADER SECTION */}
      <section className="px-6 max-w-7xl mx-auto text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-extrabold text-midnight mb-6">
          Membangun Masa Depan <br />{" "}
          <span className="text-cyan">Digital Indonesia</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-3xl mx-auto leading-relaxed">
          CV. DIDIN JAYA adalah perusahaan teknologi yang berdedikasi memberikan
          solusi IT terintegrasi, mulai dari keamanan sistem hingga pengembangan
          perangkat lunak, untuk mendorong pertumbuhan bisnis Anda.
        </p>
      </section>

      {/* STORY & IMAGE */}
      <section className="px-6 max-w-7xl mx-auto mb-20">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 flex flex-col md:flex-row gap-12 items-center">
          <div className="w-full md:w-1/2 relative h-80 md:h-96 bg-slate-200 rounded-2xl overflow-hidden shadow-inner">
            {/* Ganti src dengan foto kantor/tim asli nanti */}
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-400 font-medium">
              [Foto Kantor / Tim Didin Jaya]
            </div>
          </div>
          <div className="w-full md:w-1/2 space-y-6">
            <h2 className="text-3xl font-bold text-midnight">
              Perjalanan Kami
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Berdiri sejak tahun 2017, CV. Didin Jaya berawal dari sebuah
              layanan service komputer sederhana di Kediri. Dengan komitmen
              tinggi terhadap kepuasan pelanggan dan inovasi teknologi, kami
              berkembang menjadi penyedia solusi IT korporat yang dipercaya oleh
              berbagai instansi pemerintah dan perusahaan swasta di Jawa Timur.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div>
                <h4 className="text-4xl font-bold text-cyan">5+</h4>
                <p className="text-sm text-slate-500 uppercase font-bold mt-1">
                  Tahun Pengalaman
                </p>
              </div>
              <div>
                <h4 className="text-4xl font-bold text-cyan">500+</h4>
                <p className="text-sm text-slate-500 uppercase font-bold mt-1">
                  Klien Puas
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="bg-midnight py-20 text-white">
        <div className="px-6 max-w-7xl mx-auto grid md:grid-cols-2 gap-12">
          <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700">
            <div className="w-12 h-12 bg-cyan rounded-lg flex items-center justify-center mb-6 text-midnight">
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
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-4">Visi Kami</h3>
            <p className="text-slate-300 leading-relaxed">
              Menjadi perusahaan solusi teknologi terdepan di Jawa Timur yang
              memberikan dampak positif melalui inovasi, keandalan, dan
              pelayanan profesional.
            </p>
          </div>
          <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-6 text-white">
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
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-4">Misi Kami</h3>
            <ul className="space-y-3 text-slate-300">
              <li className="flex gap-3">
                <span className="text-orange-500">✓</span> Menyediakan perangkat
                keras & lunak berkualitas tinggi.
              </li>
              <li className="flex gap-3">
                <span className="text-orange-500">✓</span> Memberikan layanan
                purna jual yang responsif dan solutif.
              </li>
              <li className="flex gap-3">
                <span className="text-orange-500">✓</span> Mengembangkan talenta
                lokal di bidang teknologi informasi.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
