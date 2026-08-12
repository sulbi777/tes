import React, { useState } from 'react';
import { X, Printer, FileDown, FileText, Download, Layers, CloudUpload, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { ModulAjar, TemplateRPPKemendikdasmen } from '../types';
import jsPDF from 'jspdf';

interface DocExportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  modul: ModulAjar;
  onOpenDriveModal?: () => void;
}

export const DocExportPreviewModal: React.FC<DocExportPreviewModalProps> = ({
  isOpen,
  onClose,
  modul,
  onOpenDriveModal,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateRPPKemendikdasmen>(
    modul.templateRPP || 'Kemendikdasmen Lengkap (Modul Ajar Komponen Utuh)'
  );

  const kepalaSekolahNama = modul.kepalaSekolah || 'Dra. Hj. Sri Rahayu, M.Pd';
  const kepalaSekolahNip = modul.nipKepalaSekolah || '196804121994032001';

  if (!isOpen) return null;

  // Print Handler
  const handlePrint = () => {
    window.print();
  };

  // Export to Word (.doc) Handler
  const handleExportWord = () => {
    const contentHtml = document.getElementById('printable-rpp-document')?.innerHTML;
    if (!contentHtml) return;

    const fullHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${modul.judul}</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.5; color: #000; }
          table { width: 100%; border-collapse: collapse; margin-top: 8pt; margin-bottom: 12pt; }
          th, td { border: 1px solid #000; padding: 6pt; text-align: left; vertical-align: top; font-size: 10pt; }
          th { bg-color: #f2f2f2; font-weight: bold; }
          .kop-header { text-align: center; font-weight: bold; margin-bottom: 15pt; border-bottom: 3px double #000; padding-bottom: 8pt; }
          .section-title { font-size: 11pt; font-weight: bold; background-color: #e6e6e6; margin-top: 14pt; margin-bottom: 6pt; padding: 4pt 6pt; border: 1px solid #000; text-transform: uppercase; }
          .sub-title { font-size: 10.5pt; font-weight: bold; margin-top: 8pt; margin-bottom: 4pt; }
          .sig-table { border: none !important; margin-top: 30pt; }
          .sig-table td { border: none !important; text-align: center; }
          .badge { display: inline-block; padding: 2px 6px; border: 1px solid #000; margin-right: 4px; font-size: 9pt; }
        </style>
      </head>
      <body>
        ${contentHtml}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', fullHtml], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ModulAjar_SMAN106_${modul.mataPelajaran}_Kelas${modul.kelas}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export to PDF via jsPDF (Multi-Page Complete Document)
  const handleExportPDF = () => {
    const doc = new jsPDF('p', 'pt', 'a4');
    const margin = 40;
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const contentWidth = pageWidth - margin * 2;
    let y = 40;

    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - 40) {
        doc.addPage();
        y = 40;
        doc.setFont('Times', 'Italic');
        doc.setFontSize(8);
        doc.text(`Modul Ajar ${modul.mataPelajaran} Kelas ${modul.kelas} - SMAN 106 Jakarta`, margin, y);
        doc.line(margin, y + 4, pageWidth - margin, y + 4);
        y += 20;
      }
    };

    // 1. Kop Surat
    doc.setFont('Times', 'Bold');
    doc.setFontSize(11);
    doc.text('PEMERINTAH PROVINSI DKI JAKARTA', pageWidth / 2, y, { align: 'center' }); y += 14;
    doc.setFontSize(12);
    doc.text('DINAS PENDIDIKAN', pageWidth / 2, y, { align: 'center' }); y += 15;
    doc.setFontSize(14);
    doc.text('SEKOLAH MENENGAH ATAS (SMA) NEGERI 106 JAKARTA', pageWidth / 2, y, { align: 'center' }); y += 14;
    doc.setFont('Times', 'Normal');
    doc.setFontSize(8.5);
    doc.text('Jl. Gandaria I No. 32, Pekayon, Pasar Rebo, Jakarta Timur 13710 | Telp: (021) 8711382', pageWidth / 2, y, { align: 'center' }); y += 11;
    doc.text('Website: www.sman106jkt.sch.id | Email: info@sman106jkt.sch.id | NPSN: 20103289 | Akreditasi A', pageWidth / 2, y, { align: 'center' }); y += 8;

    // Double border line
    doc.setLineWidth(2);
    doc.line(margin, y, pageWidth - margin, y); y += 3;
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y); y += 18;

    // Title
    doc.setFont('Times', 'Bold');
    doc.setFontSize(13);
    doc.text('MODUL AJAR KURIKULUM MERDEKA', pageWidth / 2, y, { align: 'center' }); y += 14;
    doc.setFontSize(9.5);
    doc.text(`STANDAR KEMENDIKDASMEN: ${selectedTemplate}`, pageWidth / 2, y, { align: 'center' }); y += 13;
    doc.setFontSize(9);
    doc.text(`TAHUN AJARAN ${modul.tahunAjaran}`, pageWidth / 2, y, { align: 'center' }); y += 20;

    // Section Helpers
    const addSectionHeader = (title: string) => {
      checkPageBreak(30);
      doc.setFillColor(240, 240, 240);
      doc.rect(margin, y, contentWidth, 18, 'F');
      doc.setFont('Times', 'Bold');
      doc.setFontSize(10);
      doc.text(title, margin + 8, y + 13);
      y += 24;
    };

    const addSubSectionHeader = (title: string) => {
      checkPageBreak(20);
      doc.setFont('Times', 'Bold');
      doc.setFontSize(9.5);
      doc.text(title, margin, y);
      y += 14;
    };

    const addTextParagraph = (text: string, indent = 10) => {
      doc.setFont('Times', 'Normal');
      doc.setFontSize(9);
      const lines = doc.splitTextToSize(text || '-', contentWidth - indent);
      checkPageBreak(lines.length * 12 + 4);
      doc.text(lines, margin + indent, y);
      y += lines.length * 12 + 6;
    };

    // I. INFORMASI UMUM
    addSectionHeader('I. INFORMASI UMUM');

    addSubSectionHeader('1. Identitas Modul');
    addTextParagraph(`Nama Mata Pelajaran: ${modul.mataPelajaran}`);
    addTextParagraph(`Fase / Kelas / Semester: Fase ${modul.fase} / Kelas ${modul.kelas} / Semester ${modul.semester}`);
    addTextParagraph(`Alokasi Waktu: ${modul.alokasiWaktu}`);
    addTextParagraph(`Guru Penyusun: ${modul.penyusun} (NIP. ${modul.nipPenyusun})`);
    addTextParagraph(`Kepala Sekolah: ${kepalaSekolahNama} (NIP. ${kepalaSekolahNip})`);
    addTextParagraph(`Sekolah / Tahun Ajaran: SMAN 106 Jakarta / ${modul.tahunAjaran}`);

    addSubSectionHeader('2. Kompetensi Awal');
    addTextParagraph(modul.alurTujuanPembelajaran || 'Peserta didik telah memiliki pemahaman dasar awal mata pelajaran.');

    addSubSectionHeader('3. Profil Pelajar Pancasila');
    const p3List = [];
    if (modul.profilPancasila?.berimanBertaqwa) p3List.push('Beriman, Bertakwa kepada Tuhan YME, & Berakhlak Mulia');
    if (modul.profilPancasila?.berkebinekaanGlobal) p3List.push('Berkebinekaan Global');
    if (modul.profilPancasila?.gotongRoyong) p3List.push('Gotong Royong');
    if (modul.profilPancasila?.mandiri) p3List.push('Mandiri');
    if (modul.profilPancasila?.bernalarKritis) p3List.push('Bernalar Kritis');
    if (modul.profilPancasila?.kreatif) p3List.push('Kreatif');
    addTextParagraph(p3List.length > 0 ? p3List.map(p => `• ${p}`).join('\n') : '• Bernalar Kritis, Gotong Royong, Mandiri, Kreatif');

    addSubSectionHeader('4. Sarana dan Prasarana');
    addTextParagraph(modul.saranaPrasarana || 'Laptop, LCD Proyektor, Akses Internet/Wi-Fi SMAN 106, Lembar Kerja (LKPD), Modul Digital.');

    addSubSectionHeader('5. Target Peserta Didik');
    addTextParagraph(modul.targetPesertaDidik || 'Peserta didik reguler/tipikal (heterogen kelas X/XI/XII SMAN 106 Jakarta).');

    addSubSectionHeader('6. Model & Metode Pembelajaran');
    addTextParagraph(`Model Utama: ${modul.modelPembelajaran}\nMetode: Diskusi Kelompok, Eksplorasi Kontekstual, Presentasi, Penugasan Terbimbing.`);

    y += 10;

    // II. KOMPONEN INTI
    addSectionHeader('II. KOMPONEN INTI');

    addSubSectionHeader('1. Capaian Pembelajaran (CP)');
    addTextParagraph(modul.capaianPembelajaran);

    addSubSectionHeader('2. Alur Tujuan Pembelajaran (ATP)');
    addTextParagraph(modul.alurTujuanPembelajaran);

    addSubSectionHeader('3. Tujuan Pembelajaran (TP)');
    const tpList = Array.isArray(modul.tujuanPembelajaran) ? modul.tujuanPembelajaran : [];
    addTextParagraph(tpList.map((tp, idx) => `${idx + 1}. ${tp}`).join('\n'));

    addSubSectionHeader('4. Pemahaman Bermakna');
    addTextParagraph(modul.pemahamanBermakna);

    addSubSectionHeader('5. Pertanyaan Pemantik');
    const qList = Array.isArray(modul.pertanyaanPemantik) ? modul.pertanyaanPemantik : [];
    addTextParagraph(qList.map((q) => `• ${q}`).join('\n'));

    addSubSectionHeader('6. Strategi Pembelajaran Bersetara (Diferensiasi)');
    addTextParagraph(`- Diferensiasi Konten: ${modul.strategiDiferensiasi?.konten || '-'}`);
    addTextParagraph(`- Diferensiasi Proses: ${modul.strategiDiferensiasi?.proses || '-'}`);
    addTextParagraph(`- Diferensiasi Produk: ${modul.strategiDiferensiasi?.produk || '-'}`);

    addSubSectionHeader('7. Kegiatan Pembelajaran per Pertemuan');
    if (modul.kegiatanPembelajaran && modul.kegiatanPembelajaran.length > 0) {
      modul.kegiatanPembelajaran.forEach((keg) => {
        addSubSectionHeader(`Pertemuan Ke-${keg.pertemuanKe} (${keg.alokasiWaktu})`);
        addTextParagraph(`Pendahuluan:\n${keg.pendahuluan.map(p => `  • ${p}`).join('\n')}`);
        if (keg.kegiatanInti && keg.kegiatanInti.length > 0) {
          addTextParagraph(`Kegiatan Inti (${modul.modelPembelajaran}):\n` + 
            keg.kegiatanInti.map(i => `  [${i.langkahModel}]\n   - Guru: ${i.aktivitasGuru}\n   - Siswa: ${i.aktivitasSiswa}${i.diferensiasi ? `\n   - Catatan Diferensiasi: ${i.diferensiasi}` : ''}`).join('\n')
          );
        }
        addTextParagraph(`Penutup:\n${keg.penutup.map(p => `  • ${p}`).join('\n')}`);
      });
    }

    addSubSectionHeader('8. Asesmen Pembelajaran & KKTP');
    addTextParagraph(`- Asesmen Diagnostik: ${modul.asesmen.diagnostik}`);
    addTextParagraph(`- Asesmen Formatif: ${modul.asesmen.formatif}`);
    addTextParagraph(`- Asesmen Sumatif: ${modul.asesmen.sumatif}`);
    addTextParagraph(`- KKTP (Kriteria Ketercapaian): ${modul.asesmen.kktp}`);
    addTextParagraph(`- Rubrik Penilaian: ${modul.asesmen.rubrikNilai}`);

    addSubSectionHeader('9. Program Pengayaan dan Remedial');
    addTextParagraph('Pengayaan: Pemberian studi kasus tingkat tinggi/kontekstual bagi peserta didik yang telah mencapai KKTP.\nRemedial: Pendampingan tutor sebaya dan pembelajaran ulang indikator yang belum tuntas.');

    addSubSectionHeader('10. Refleksi Peserta Didik dan Guru');
    addTextParagraph('Refleksi Guru: Evaluasi ketepatan alokasi waktu dan efektivitas sintaks model pembelajaran.\nRefleksi Siswa: Lembar refleksi mandiri pemahaman materi dan pengalaman kerja kelompok.');

    y += 10;

    // III. LAMPIRAN
    addSectionHeader('III. LAMPIRAN');

    addSubSectionHeader('1. Lembar Kerja Peserta Didik (LKPD)');
    addTextParagraph(modul.lampiran?.lkpd || 'Terlampir lembar aktivitas siswa per kelompok.');

    addSubSectionHeader('2. Bahan Bacaan Guru dan Peserta Didik');
    addTextParagraph(modul.lampiran?.bahanBacaan || 'Buku teks utama Kurikulum Merdeka Kemendikdasmen & Bahan Digital SMAN 106.');

    addSubSectionHeader('3. Glosarium');
    addTextParagraph(modul.lampiran?.glosarium || 'Daftar istilah penting dan definisi operasional.');

    addSubSectionHeader('4. Daftar Pustaka');
    addTextParagraph(modul.lampiran?.daftarPustaka || 'Buku Panduan Guru & Siswa Kurikulum Merdeka, Kemendikdasmen RI.');

    y += 20;

    // IV. LEMBAR PENGESAHAN
    checkPageBreak(120);
    doc.setFont('Times', 'Normal');
    doc.setFontSize(9);
    doc.text('Mengetahui,', margin, y);
    doc.text(`Jakarta, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 380, y);
    y += 14;
    doc.setFont('Times', 'Bold');
    doc.text('Kepala SMAN 106 Jakarta', margin, y);
    doc.text('Guru Mata Pelajaran', 380, y);
    y += 50;
    doc.text(kepalaSekolahNama, margin, y);
    doc.text(modul.penyusun, 380, y);
    y += 12;
    doc.setFont('Times', 'Normal');
    doc.text(`NIP. ${kepalaSekolahNip}`, margin, y);
    doc.text(`NIP. ${modul.nipPenyusun}`, 380, y);

    doc.save(`ModulAjar_SMAN106_${modul.mataPelajaran}_Kelas${modul.kelas}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Top Control Header */}
        <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="font-bold text-sm">
                Kop Surat & Pratinjau Dokumen Resmi SMAN 106 Jakarta
              </h3>
              <p className="text-[11px] text-slate-400 font-sans">
                Standar Kementerian Pendidikan Dasar dan Menengah RI & BSKAP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDriveModal && (
              <button
                onClick={onOpenDriveModal}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span>Simpan ke GDrive</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>

            <button
              onClick={handleExportWord}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Unduh Word (.doc)</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Template Selector Bar */}
        <div className="px-4 py-2.5 bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 text-xs">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            <span className="font-semibold text-slate-300">Format Template Kemendikdasmen:</span>
          </div>

          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value as TemplateRPPKemendikdasmen)}
            className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-blue-300 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="Kemendikdasmen Lengkap (Modul Ajar Komponen Utuh)">📘 Format Kemendikdasmen Lengkap (Komponen Utuh)</option>
            <option value="Kemendikdasmen Sederhana (Format Ringkas 3 Komponen)">⚡ Format Kemendikdasmen Sederhana (3 Komponen Utama)</option>
            <option value="Kemendikdasmen Deep Learning (Mindful, Meaningful, Joyful)">💡 Format Kemendikdasmen Deep Learning (Mindful, Meaningful, Joyful)</option>
            <option value="Kemendikdasmen P5 & STEM Interdisipliner">🔬 Format Kemendikdasmen P5 & STEM Interdisipliner</option>
          </select>
        </div>

        {/* Printable Document Preview Canvas Container */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-100 dark:bg-slate-950 flex justify-center">
          <div
            id="printable-rpp-document"
            className="w-full max-w-[760px] bg-white text-slate-900 p-8 shadow-xl rounded-sm border border-slate-300 print:shadow-none print:p-0 print:border-none font-serif text-xs leading-relaxed"
          >
            {/* Kop Surat Header SMAN 106 Jakarta */}
            <div className="flex items-center justify-between pb-3 border-b-4 border-double border-slate-900 mb-6 gap-3">
              {/* Emblem Logo Left: Logo DKI Jakarta */}
              <div className="w-20 h-20 shrink-0 flex items-center justify-center p-0.5">
                <img
                  src="/logo_dki_jakarta.svg"
                  alt="Logo Provinsi DKI Jakarta Jaya Raya"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Middle Main Text */}
              <div className="text-center flex-1">
                <p className="font-bold uppercase text-[10.5pt] tracking-tight">PEMERINTAH PROVINSI DKI JAKARTA</p>
                <p className="font-bold uppercase text-[11.5pt] tracking-tight">DINAS PENDIDIKAN</p>
                <p className="font-extrabold uppercase text-[13.5pt] tracking-wide text-slate-900 mt-0.5">
                  SEKOLAH MENENGAH ATAS (SMA) NEGERI 106 JAKARTA
                </p>
                <p className="text-[8.5pt] text-slate-800 font-sans mt-0.5 leading-tight">
                  Jl. Gandaria I No. 32, Pekayon, Pasar Rebo, Jakarta Timur 13710 | Telp: (021) 8711382
                </p>
                <p className="text-[8.5pt] text-slate-800 font-sans leading-tight">
                  Website: www.sman106jkt.sch.id | Email: info@sman106jkt.sch.id | NPSN: 20103289 | Akreditasi A
                </p>
              </div>

              {/* Emblem Logo Right: Logo SMAN 106 Jakarta */}
              <div className="w-20 h-20 shrink-0 flex items-center justify-center p-0.5">
                <img
                  src="/logo_sman106_jakarta.svg"
                  alt="Logo SMA Negeri 106 Jakarta"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Document Title Header */}
            <div className="text-center mb-6">
              <h1 className="font-bold uppercase text-[13pt] underline tracking-wide">
                MODUL AJAR KURIKULUM MERDEKA
              </h1>
              <p className="font-sans font-bold text-[9pt] text-blue-900 mt-1 uppercase tracking-tight">
                STANDAR KEMENDIKDASMEN: {selectedTemplate}
              </p>
              <p className="font-sans font-semibold text-[9.5pt] text-slate-700 mt-0.5">
                TAHUN AJARAN {modul.tahunAjaran}
              </p>
            </div>

            {/* SECTION I: INFORMASI UMUM */}
            <div className="mb-6">
              <h2 className="font-bold uppercase bg-slate-100 p-1.5 border border-slate-400 text-[10pt] mb-3">
                I. INFORMASI UMUM
              </h2>

              <div className="space-y-4">
                {/* 1. Identitas */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1.5">1. Identitas Modul Ajar</h3>
                  <table className="w-full border-collapse border border-slate-400 text-xs">
                    <tbody>
                      <tr>
                        <td className="p-2 font-bold w-1/3 border border-slate-400 bg-slate-50">Nama Mata Pelajaran</td>
                        <td className="p-2 border border-slate-400 font-semibold">{modul.mataPelajaran}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Fase / Kelas / Semester</td>
                        <td className="p-2 border border-slate-400">Fase {modul.fase} / Kelas {modul.kelas} / Semester {modul.semester}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Alokasi Waktu</td>
                        <td className="p-2 border border-slate-400">{modul.alokasiWaktu}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Satuan Pendidikan & Th. Ajaran</td>
                        <td className="p-2 border border-slate-400">SMAN 106 Jakarta / {modul.tahunAjaran}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Guru Penyusun / NIP</td>
                        <td className="p-2 border border-slate-400">{modul.penyusun} (NIP. {modul.nipPenyusun})</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Kepala SMAN 106 Jakarta / NIP</td>
                        <td className="p-2 border border-slate-400">{kepalaSekolahNama} (NIP. {kepalaSekolahNip})</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Model Pembelajaran Utama</td>
                        <td className="p-2 border border-slate-400 font-bold text-blue-900">{modul.modelPembelajaran}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* 2. Kompetensi Awal */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1">2. Kompetensi Awal</h3>
                  <p className="p-2.5 border border-slate-300 rounded-sm bg-slate-50/50">
                    {modul.alurTujuanPembelajaran || 'Peserta didik telah memiliki pemahaman dasar awal mata pelajaran.'}
                  </p>
                </div>

                {/* 3. Profil Pelajar Pancasila */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1.5">3. Profil Pelajar Pancasila</h3>
                  <div className="grid grid-cols-2 gap-1.5 p-2.5 border border-slate-300 rounded-sm bg-slate-50/50">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.berimanBertaqwa ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.berkebinekaanGlobal ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Berkebinekaan Global</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.gotongRoyong ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Gotong Royong</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.mandiri ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Mandiri</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.bernalarKritis ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Bernalar Kritis</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${modul.profilPancasila?.kreatif ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>Kreatif</span>
                    </span>
                  </div>
                </div>

                {/* 4. Sarana Prasarana & Target Siswa */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">4. Sarana dan Prasarana</h3>
                    <p className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      {modul.saranaPrasarana || 'Laptop, LCD Proyektor, Wi-Fi SMAN 106, Modul Pembelajaran Digital, LKPD.'}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">5. Target Peserta Didik</h3>
                    <p className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      {modul.targetPesertaDidik || 'Peserta didik reguler/tipikal kelas X/XI/XII SMAN 106 Jakarta.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION II: KOMPONEN INTI */}
            <div className="mb-6">
              <h2 className="font-bold uppercase bg-slate-100 p-1.5 border border-slate-400 text-[10pt] mb-3">
                II. KOMPONEN INTI
              </h2>

              <div className="space-y-4">
                {/* CP & ATP */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1">1. Capaian Pembelajaran (CP)</h3>
                  <p className="p-2.5 border border-slate-300 rounded-sm bg-slate-50/50">
                    {modul.capaianPembelajaran}
                  </p>
                </div>

                {/* TP */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1">2. Tujuan Pembelajaran (TP)</h3>
                  <ul className="list-disc pl-5 p-2.5 border border-slate-300 rounded-sm space-y-1">
                    {(Array.isArray(modul.tujuanPembelajaran) ? modul.tujuanPembelajaran : []).map((tp, idx) => (
                      <li key={idx}>{tp}</li>
                    ))}
                  </ul>
                </div>

                {/* Pemahaman Bermakna & Pertanyaan Pemantik */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">3. Pemahaman Bermakna</h3>
                    <p className="p-2.5 border border-slate-300 rounded-sm text-[11px]">
                      {modul.pemahamanBermakna}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">4. Pertanyaan Pemantik</h3>
                    <ul className="list-disc pl-5 p-2.5 border border-slate-300 rounded-sm text-[11px] space-y-0.5">
                      {(Array.isArray(modul.pertanyaanPemantik) ? modul.pertanyaanPemantik : []).map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Diferensiasi */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1.5">5. Strategi Pembelajaran Bersetara (Diferensiasi)</h3>
                  <table className="w-full border-collapse border border-slate-400 text-xs">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="p-2 border border-slate-400 text-left font-bold w-1/3">Diferensiasi Konten</th>
                        <th className="p-2 border border-slate-400 text-left font-bold w-1/3">Diferensiasi Proses</th>
                        <th className="p-2 border border-slate-400 text-left font-bold w-1/3">Diferensiasi Produk</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border border-slate-400">{modul.strategiDiferensiasi?.konten || '-'}</td>
                        <td className="p-2 border border-slate-400">{modul.strategiDiferensiasi?.proses || '-'}</td>
                        <td className="p-2 border border-slate-400">{modul.strategiDiferensiasi?.produk || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Kegiatan Pembelajaran per Pertemuan */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1.5">6. Kegiatan Pembelajaran per Pertemuan</h3>
                  {modul.kegiatanPembelajaran && modul.kegiatanPembelajaran.length > 0 ? (
                    <div className="space-y-3">
                      {modul.kegiatanPembelajaran.map((keg, idx) => (
                        <div key={idx} className="border border-slate-400 p-3 rounded-sm space-y-2">
                          <p className="font-bold text-[10pt] text-blue-900 border-b border-slate-300 pb-1">
                            Pertemuan Ke-{keg.pertemuanKe} (Alokasi Waktu: {keg.alokasiWaktu})
                          </p>
                          
                          <div>
                            <span className="font-bold text-[9pt]">Pendahuluan:</span>
                            <ul className="list-disc pl-5 text-[11px] space-y-0.5">
                              {keg.pendahuluan.map((p, pIdx) => (
                                <li key={pIdx}>{p}</li>
                              ))}
                            </ul>
                          </div>

                          {keg.kegiatanInti && keg.kegiatanInti.length > 0 && (
                            <div>
                              <span className="font-bold text-[9pt]">Kegiatan Inti ({modul.modelPembelajaran}):</span>
                              <table className="w-full border-collapse border border-slate-300 text-[11px] mt-1">
                                <thead>
                                  <tr className="bg-slate-50">
                                    <th className="p-1.5 border border-slate-300 w-1/4">Sintaks Model</th>
                                    <th className="p-1.5 border border-slate-300 w-3/8">Aktivitas Guru</th>
                                    <th className="p-1.5 border border-slate-300 w-3/8">Aktivitas Peserta Didik</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {keg.kegiatanInti.map((step, sIdx) => (
                                    <tr key={sIdx}>
                                      <td className="p-1.5 border border-slate-300 font-bold bg-slate-50/50">{step.langkahModel}</td>
                                      <td className="p-1.5 border border-slate-300">{step.aktivitasGuru}</td>
                                      <td className="p-1.5 border border-slate-300">
                                        {step.aktivitasSiswa}
                                        {step.diferensiasi && (
                                          <p className="text-[10px] text-blue-800 italic mt-1 font-sans">
                                            Catatan Diferensiasi: {step.diferensiasi}
                                          </p>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          <div>
                            <span className="font-bold text-[9pt]">Penutup:</span>
                            <ul className="list-disc pl-5 text-[11px] space-y-0.5">
                              {keg.penutup.map((p, pIdx) => (
                                <li key={pIdx}>{p}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="p-2.5 border border-slate-300 rounded-sm text-[11px]">
                      Pendahuluan (15 Menit): Apersepsi & Kesadaran Diri • Kegiatan Inti (60 Menit): Eksplorasi konsep, sintaks {modul.modelPembelajaran}, diskusi kelompok, presentasi • Penutup (15 Menit): Simpulan, refleksi, umpan balik.
                    </p>
                  )}
                </div>

                {/* Asesmen & KKTP */}
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1.5">7. Asesmen Pembelajaran & KKTP</h3>
                  <table className="w-full border-collapse border border-slate-400 text-xs mb-2">
                    <tbody>
                      <tr>
                        <td className="p-2 font-bold w-1/3 border border-slate-400 bg-slate-50">Asesmen Diagnostik</td>
                        <td className="p-2 border border-slate-400">{modul.asesmen.diagnostik}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Asesmen Formatif</td>
                        <td className="p-2 border border-slate-400">{modul.asesmen.formatif}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Asesmen Sumatif</td>
                        <td className="p-2 border border-slate-400">{modul.asesmen.sumatif}</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold border border-slate-400 bg-slate-50">Kriteria Ketercapaian (KKTP)</td>
                        <td className="p-2 border border-slate-400 font-bold text-emerald-800">{modul.asesmen.kktp}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Pengayaan & Remedial */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">8. Program Pengayaan</h3>
                    <p className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      Pemberian tugas eksplorasi materi tingkat lanjut kontekstual Jakarta bagi siswa yang telah mencapai KKTP.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">9. Program Remedial</h3>
                    <p className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      Bimbingan perorangan/kelompok kecil dan tutor sebaya untuk indikator CP yang belum tuntas.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION III: LAMPIRAN */}
            <div className="mb-6">
              <h2 className="font-bold uppercase bg-slate-100 p-1.5 border border-slate-400 text-[10pt] mb-3">
                III. LAMPIRAN MODUL AJAR
              </h2>

              <div className="space-y-3">
                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1">1. Lembar Kerja Peserta Didik (LKPD)</h3>
                  <div className="p-2.5 border border-slate-300 rounded-sm text-[11px]">
                    {modul.lampiran?.lkpd || 'Terlampir Lembar Kerja Peserta Didik (LKPD) berisi petunjuk diskusi, permasalahan kontekstual, dan kolom analisis.'}
                  </div>
                </div>

                {/* Media Gambar & Diagram Pembelajaran ATP */}
                {Array.isArray(modul.gambarATP) && modul.gambarATP.filter(g => g.selected !== false).length > 0 && (
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1.5 flex items-center gap-1.5 text-blue-900">
                      <ImageIcon className="w-4 h-4 text-blue-700 shrink-0" />
                      <span>Media Gambar & Diagram Konseptual ATP:</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 border border-slate-300 rounded-sm bg-slate-50/60">
                      {modul.gambarATP.filter(g => g.selected !== false).map((gItem, idx) => (
                        <div key={gItem.id || idx} className="flex flex-col items-center bg-white p-2 border border-slate-200 rounded-sm">
                          <img
                            src={gItem.url}
                            alt={gItem.caption || 'Media ATP'}
                            className="w-full h-36 object-cover rounded-xs mb-1.5 border border-slate-300"
                            referrerPolicy="no-referrer"
                          />
                          <p className="text-[10px] text-slate-800 font-sans italic font-medium text-center leading-tight">
                            {gItem.caption}
                          </p>
                          {gItem.sumber && (
                            <span className="text-[9px] text-slate-500 font-sans mt-0.5">Sumber: {gItem.sumber}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-[9.5pt] mb-1">2. Bahan Bacaan Guru & Peserta Didik</h3>
                  <div className="p-2.5 border border-slate-300 rounded-sm text-[11px]">
                    {modul.lampiran?.bahanBacaan || 'Buku Panduan Guru & Siswa Kurikulum Merdeka Kemendikdasmen RI, serta Bahan Ajar Digital SMAN 106.'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">3. Glosarium</h3>
                    <div className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      {modul.lampiran?.glosarium || 'Daftar istilah kunci dan pengertian operasional.'}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-[9.5pt] mb-1">4. Daftar Pustaka</h3>
                    <div className="p-2 border border-slate-300 rounded-sm text-[11px]">
                      {modul.lampiran?.daftarPustaka || 'Buku Paket Kurikulum Merdeka Kemendikdasmen RI, Jakarta, 2024.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION IV: LEMBAR PENGESAHAN */}
            <div className="pt-6 mt-8 border-t-2 border-slate-400">
              <p className="font-bold text-[10pt] uppercase text-center mb-4">LEMBAR PENGESAHAN</p>
              <table className="w-full border-0 text-center font-serif text-xs">
                <tbody>
                  <tr>
                    <td className="w-1/2 align-top">
                      <p>Mengetahui,</p>
                      <p className="font-bold">Kepala SMAN 106 Jakarta</p>
                      <div className="h-20" />
                      <p className="font-bold underline">{kepalaSekolahNama}</p>
                      <p>NIP. {kepalaSekolahNip}</p>
                    </td>

                    <td className="w-1/2 align-top">
                      <p>Jakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      <p className="font-bold">Guru Mata Pelajaran</p>
                      <div className="h-20" />
                      <p className="font-bold underline">{modul.penyusun}</p>
                      <p>NIP. {modul.nipPenyusun}</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
