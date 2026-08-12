import React, { useState } from 'react';
import { 
  UserPlus, 
  Users, 
  ShieldCheck, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  UserCheck, 
  Key, 
  GraduationCap, 
  Building2, 
  Mail, 
  Award, 
  Save, 
  X, 
  Download, 
  UserCog,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { UserProfile, Role } from '../types';

interface AdminUserViewProps {
  users: UserProfile[];
  currentUser: UserProfile;
  onAddUser: (newUser: UserProfile) => void;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onDeleteUser: (userId: string) => void;
  onSwitchUser: (user: UserProfile) => void;
}

export const AdminUserView: React.FC<AdminUserViewProps> = ({
  users,
  currentUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onSwitchUser,
}) => {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Modal / Form States
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New User Form State
  const [nama, setNama] = useState('');
  const [nip, setNip] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('guru');
  const [mataPelajaran, setMataPelajaran] = useState('Matematika');
  const [pangkatGolongan, setPangkatGolongan] = useState('Penata / III c');
  const [jabatan, setJabatan] = useState('Guru Ahli Muda');

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleSwitchUserWithNotif = (usr: UserProfile) => {
    onSwitchUser(usr);
    showNotification(`Beralih aktif ke akun: ${usr.nama} (${usr.role === 'admin' ? 'Admin Portal' : usr.role === 'kepala_sekolah' ? 'Kepala Sekolah' : usr.role === 'tim_kurikulum' ? 'Tim Kurikulum' : usr.mataPelajaran})`);
  };

  const resetForm = () => {
    setNama('');
    setNip('');
    setEmail('');
    setRole('guru');
    setMataPelajaran('Matematika');
    setPangkatGolongan('Penata / III c');
    setJabatan('Guru Ahli Muda');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !nip.trim()) {
      alert('Nama lengkap dan NIP wajib diisi!');
      return;
    }

    const newUser: UserProfile = {
      id: `usr_106_${Date.now().toString().slice(-6)}`,
      nama: nama.trim(),
      nip: nip.trim(),
      email: email.trim() || `${nama.toLowerCase().replace(/\s+/g, '.')}@sman106jkt.sch.id`,
      role,
      mataPelajaran: role === 'kepala_sekolah' ? 'Manajemen Pendidikan' : mataPelajaran,
      pangkatGolongan: pangkatGolongan || 'Penata Muda / III a',
      jabatan: jabatan || (role === 'kepala_sekolah' ? 'Kepala SMAN 106 Jakarta' : 'Guru Mata Pelajaran'),
    };

    onAddUser(newUser);
    showNotification(`Akun "${newUser.nama}" berhasil ditambahkan ke portal!`);
    resetForm();
    setIsAddFormOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    onUpdateUser(editingUser);
    showNotification(`Data akun "${editingUser.nama}" berhasil diperbarui!`);
    setEditingUser(null);
  };

  const handleDelete = (userToDelete: UserProfile) => {
    if (userToDelete.id === currentUser.id) {
      alert('Anda tidak dapat menghapus akun yang sedang digunakan saat ini!');
      return;
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus akun "${userToDelete.nama}" (NIP: ${userToDelete.nip})?`)) {
      onDeleteUser(userToDelete.id);
      showNotification(`Akun "${userToDelete.nama}" telah dihapus.`);
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.nip.includes(searchTerm) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.mataPelajaran.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // Role Badges Generator
  const renderRoleBadge = (r: Role) => {
    switch (r) {
      case 'admin':
        return (
          <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 w-fit">
            <ShieldCheck className="w-3 h-3" />
            Administrator
          </span>
        );
      case 'kepala_sekolah':
        return (
          <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 w-fit">
            <Award className="w-3 h-3 text-amber-600" />
            Kepala Sekolah
          </span>
        );
      case 'tim_kurikulum':
        return (
          <span className="px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 w-fit">
            <GraduationCap className="w-3 h-3" />
            Tim Kurikulum
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 w-fit">
            <UserCheck className="w-3 h-3" />
            Guru Pengampu
          </span>
        );
    }
  };

  // Export User List JSON
  const handleExportUsers = () => {
    const dataStr = JSON.stringify(users, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Daftar_Pengguna_SMAN106_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-wider">
              <UserCog className="w-3.5 h-3.5" />
              <span>Panel Administrator Sistem SMAN 106</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Manajemen Akun & Pengguna Portal
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Kelola akses akun pendidik, staf tim kurikulum, kepala sekolah, dan administrator portal SMAN 106 Jakarta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setIsAddFormOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Akun Baru</span>
            </button>

            <button
              onClick={handleExportUsers}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-blue-400" />
              <span>Ekspor Data (.json)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notification Banner */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Pengguna
            </p>
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {users.length} <span className="text-xs font-normal text-slate-400">Akun</span>
            </p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Guru Mata Pelajaran
            </p>
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {users.filter((u) => u.role === 'guru').length} <span className="text-xs font-normal text-slate-400">Guru</span>
            </p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tim Kurikulum
            </p>
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {users.filter((u) => u.role === 'tim_kurikulum').length} <span className="text-xs font-normal text-slate-400">Staf</span>
            </p>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Administrator TI
            </p>
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {users.filter((u) => u.role === 'admin').length} <span className="text-xs font-normal text-slate-400">Admin</span>
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
        {/* Search Field */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama guru, NIP, email, atau mata pelajaran..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Role Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Peran / Role</option>
            <option value="guru">Guru Mata Pelajaran</option>
            <option value="kepala_sekolah">Kepala Sekolah</option>
            <option value="tim_kurikulum">Tim Kurikulum</option>
            <option value="admin">Administrator TI</option>
          </select>
        </div>
      </div>

      {/* Users Directory Table / Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Daftar Akun Pengguna SMAN 106 Jakarta</span>
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Menampilkan {filteredUsers.length} dari {users.length} akun
          </span>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-bold text-sm">Tidak ditemukan akun yang sesuai.</p>
            <p className="text-xs">Coba ubah kata kunci pencarian atau filter peran di atas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Profil Pendidik / Staf</th>
                  <th className="p-3.5">NIP & Contact</th>
                  <th className="p-3.5">Peran / Role</th>
                  <th className="p-3.5">Mata Pelajaran</th>
                  <th className="p-3.5">Jabatan & Golongan</th>
                  <th className="p-3.5 text-right">Aksi Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredUsers.map((usr) => {
                  const isCurrent = usr.id === currentUser.id;
                  return (
                    <tr
                      key={usr.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition ${
                        isCurrent ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      {/* Name & Avatar */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
                            {usr.nama.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-slate-900 dark:text-white text-xs">
                                {usr.nama}
                              </p>
                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-[9px]">
                                  (Aktif)
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              ID: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-[10px]">{usr.id}</code>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* NIP & Email */}
                      <td className="p-3.5 space-y-0.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          NIP. {usr.nip}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          <span>{usr.email}</span>
                        </p>
                      </td>

                      {/* Role Badge */}
                      <td className="p-3.5">{renderRoleBadge(usr.role)}</td>

                      {/* Subject */}
                      <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        {usr.mataPelajaran}
                      </td>

                      {/* Position & Grade */}
                      <td className="p-3.5 space-y-0.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {usr.jabatan}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                          {usr.pangkatGolongan}
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Switch User Button */}
                          <button
                            onClick={() => handleSwitchUserWithNotif(usr)}
                            title="Simulasikan Login / Masuk Sebagai Pengguna Ini"
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] transition flex items-center gap-1 ${
                              isCurrent
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{isCurrent ? 'Aktif' : 'Masuk'}</span>
                          </button>

                          {/* Edit Button */}
                          <button
                            onClick={() => setEditingUser(usr)}
                            title="Edit Data Pengguna"
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => handleDelete(usr)}
                            disabled={isCurrent}
                            title="Hapus Akun Pengguna"
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-600 hover:text-white text-slate-600 dark:text-slate-300 transition disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah Akun Baru */}
      {isAddFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8 flex flex-col">
            <div className="p-5 bg-blue-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5" />
                <h3 className="font-bold text-base">Tambah Akun Pengguna Baru</h3>
              </div>
              <button
                onClick={() => setIsAddFormOpen(false)}
                className="p-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap & Gelar Pendidik: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Drs. Bambang Hermanu, M.Si"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIP (18-Digit Pegawai): *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="198205122010011005"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Peran / Role Portal:
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as Role)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="guru">Guru Mata Pelajaran</option>
                    <option value="kepala_sekolah">Kepala Sekolah</option>
                    <option value="tim_kurikulum">Tim Kurikulum</option>
                    <option value="admin">Administrator TI</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Resmi SMAN 106 Jakarta:
                </label>
                <input
                  type="email"
                  placeholder="nama.lengkap@sman106jkt.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mata Pelajaran Utama:
                  </label>
                  <input
                    type="text"
                    disabled={role === 'kepala_sekolah'}
                    placeholder="Matematika / Fisika / dll"
                    value={role === 'kepala_sekolah' ? 'Manajemen Pendidikan' : mataPelajaran}
                    onChange={(e) => setMataPelajaran(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Pangkat / Golongan:
                  </label>
                  <input
                    type="text"
                    placeholder="Penata / III c"
                    value={pangkatGolongan}
                    onChange={(e) => setPangkatGolongan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jabatan di SMAN 106 Jakarta:
                </label>
                <input
                  type="text"
                  placeholder="Guru Ahli Muda / Ketua MGMP / Tim Kurikulum"
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddFormOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 transition"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-md shadow-blue-600/20 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Akun Pengguna</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Data Pengguna */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8 flex flex-col">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-base">Edit Data Akun Pengguna</h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap & Gelar:
                </label>
                <input
                  type="text"
                  required
                  value={editingUser.nama}
                  onChange={(e) => setEditingUser({ ...editingUser, nama: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIP Pegawai:
                  </label>
                  <input
                    type="text"
                    required
                    value={editingUser.nip}
                    onChange={(e) => setEditingUser({ ...editingUser, nip: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Peran / Role:
                  </label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as Role })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="guru">Guru Mata Pelajaran</option>
                    <option value="kepala_sekolah">Kepala Sekolah</option>
                    <option value="tim_kurikulum">Tim Kurikulum</option>
                    <option value="admin">Administrator TI</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Resmi SMAN 106:
                </label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mata Pelajaran:
                  </label>
                  <input
                    type="text"
                    value={editingUser.mataPelajaran}
                    onChange={(e) => setEditingUser({ ...editingUser, mataPelajaran: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Pangkat / Golongan:
                  </label>
                  <input
                    type="text"
                    value={editingUser.pangkatGolongan}
                    onChange={(e) => setEditingUser({ ...editingUser, pangkatGolongan: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jabatan Resmi:
                </label>
                <input
                  type="text"
                  value={editingUser.jabatan}
                  onChange={(e) => setEditingUser({ ...editingUser, jabatan: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 transition"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-md shadow-blue-600/20 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Perbarui Data Akun</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
