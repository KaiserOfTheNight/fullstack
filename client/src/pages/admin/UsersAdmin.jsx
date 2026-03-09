import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit, Trash2, UserPlus, Search, X,
  AlertTriangle, ChevronDown, Users, Shield, User, Crown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../../lib/axios';

const ROLES = ['Player', 'Owner', 'Admin'];

const roleMeta = {
  Admin:  { cls: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',   dot: 'bg-blue-500',   icon: Shield },
  Owner:  { cls: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200', dot: 'bg-violet-500', icon: Crown },
  Player: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', dot: 'bg-emerald-500', icon: User },
};

const UsersAdmin = () => {
  const [users, setUsers]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm]     = useState('');
  const [roleFilter, setRoleFilter]     = useState('');
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstance.get('/admin/users');
      setUsers(data);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    try {
      await axiosInstance.delete(`/admin/users/${selectedUser._id}`);
      toast.success('Utilisateur supprimé');
      setShowDeleteModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axiosInstance.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Rôle mis à jour');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  };

  // ── BUG FIX: optional chaining prevents crash when fields are undefined ──
  const filteredUsers = users.filter(u => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (u.fullName?.toLowerCase() ?? '').includes(q) ||
      (u.email?.toLowerCase()    ?? '').includes(q) ||
      (u.role?.toLowerCase()     ?? '').includes(q);
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  const counts = {
    total:  users.length,
    admins: users.filter(u => u.role === 'Admin').length,
    owners: users.filter(u => u.role === 'Owner').length,
    players:users.filter(u => u.role === 'Player').length,
  };

  /* ── Loading ── */
  if (loading) return (
    <Wrap>
      <div className="flex flex-col items-center gap-5 py-24">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-[3px] border-blue-100" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-blue-600 animate-spin" />
          <div className="absolute inset-[5px] rounded-full bg-blue-50 flex items-center justify-center">
            <Users size={16} className="text-blue-600" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-blue-500">Chargement</p>
          <p className="text-slate-400 text-sm mt-1">Récupération des utilisateurs…</p>
        </div>
      </div>
    </Wrap>
  );

  return (
    <Wrap>
      {/* ── Header ── */}
      <div className="fade-up flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7" style={{ animationDelay: '0ms' }}>
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-blue-500 mb-1.5">Administration</p>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">Utilisateurs</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">{filteredUsers.length} utilisateur{filteredUsers.length !== 1 ? 's' : ''} affiché{filteredUsers.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => navigate('/create-user')}
          className="shrink-0 inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-2xl shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:shadow-[0_6px_28px_rgba(37,99,235,0.45)] transition-all duration-200 hover:-translate-y-0.5"
        >
          <UserPlus size={16} />
          Créer un utilisateur
        </button>
      </div>

      {/* ── Stat chips ── */}
      <div className="fade-up grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6" style={{ animationDelay: '50ms' }}>
        {[
          { label: 'Total',    value: counts.total,   color: 'text-slate-700',   bg: 'bg-white',       ring: 'ring-slate-200' },
          { label: 'Admins',   value: counts.admins,  color: 'text-blue-700',    bg: 'bg-blue-50',     ring: 'ring-blue-200' },
          { label: 'Owners',   value: counts.owners,  color: 'text-violet-700',  bg: 'bg-violet-50',   ring: 'ring-violet-200' },
          { label: 'Players',  value: counts.players, color: 'text-emerald-700', bg: 'bg-emerald-50',  ring: 'ring-emerald-200' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} ring-1 ${c.ring} rounded-2xl px-4 py-3 flex items-center justify-between`}>
            <span className="text-[11px] font-bold tracking-widest uppercase text-slate-400">{c.label}</span>
            <span className={`text-xl font-extrabold ${c.color}`}>{c.value}</span>
          </div>
        ))}
      </div>

      {/* ── Search + role filter ── */}
      <div className="fade-up flex flex-col sm:flex-row gap-3 mb-5" style={{ animationDelay: '100ms' }}>
        <div className="relative flex-1 group">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Rechercher par nom, email ou rôle…"
            className="w-full pl-10 pr-9 py-2.5 text-sm font-medium text-slate-700 placeholder-slate-400 bg-white border border-slate-200 rounded-2xl outline-none focus:border-blue-400 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="relative">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="pl-4 pr-9 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-2xl outline-none focus:border-blue-400 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all appearance-none cursor-pointer min-w-[160px]"
          >
            <option value="">Tous les rôles</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* ── Table ── */}
      <div className="fade-up bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.05)] overflow-hidden" style={{ animationDelay: '150ms' }}>
        {filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
              <Users size={22} className="text-slate-300" />
            </div>
            <p className="text-slate-500 font-semibold text-sm">Aucun utilisateur trouvé</p>
            <p className="text-slate-400 text-xs mt-1">Essayez de modifier votre recherche</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Utilisateur', 'Email', 'Téléphone', 'Ville', 'Rôle', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-[10px] font-bold tracking-[0.18em] uppercase text-slate-400 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((user, i) => {
                  const meta = roleMeta[user.role] || roleMeta.Player;
                  const initials = (user.fullName ?? '?')[0].toUpperCase();
                  return (
                    <motion.tr
                      key={user._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="group hover:bg-slate-50/60 transition-colors duration-150"
                    >
                      {/* User */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img src={user.image} alt={user.fullName} className="w-9 h-9 rounded-2xl object-cover ring-2 ring-slate-100" />
                          ) : (
                            <div className="w-9 h-9 rounded-2xl bg-blue-600 flex items-center justify-center text-[12px] font-extrabold text-white shadow-[0_2px_8px_rgba(37,99,235,0.3)]">
                              {initials}
                            </div>
                          )}
                          <div>
                            <p className="text-[13px] font-bold text-slate-800 leading-none mb-0.5 group-hover:text-blue-700 transition-colors">
                              {user.fullName ?? '—'}
                            </p>
                            <p className="text-[11px] text-slate-400 font-medium">
                              Inscrit le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-[13px] text-slate-500 font-medium">{user.email ?? '—'}</td>

                      {/* Phone */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-[13px] text-slate-500 font-medium">{user.phone || '—'}</td>

                      {/* City */}
                      <td className="px-5 py-3.5 whitespace-nowrap text-[13px] text-slate-500 font-medium">{user.city || '—'}</td>

                      {/* Role select */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="relative inline-block">
                          <select
                            value={user.role ?? 'Player'}
                            onChange={e => handleRoleChange(user._id, e.target.value)}
                            className={`pr-7 pl-2.5 py-1.5 text-[11px] font-bold rounded-xl border-0 outline-none cursor-pointer appearance-none transition-all ${meta.cls}`}
                          >
                            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                          <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => navigate(`/update-user/${user._id}`)}
                            className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 hover:bg-blue-100 transition-colors"
                            title="Modifier"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => { setSelectedUser(user); setShowDeleteModal(true); }}
                            className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Delete modal ── */}
      <AnimatePresence>
        {showDeleteModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40"
              onClick={() => setShowDeleteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none"
            >
              <div className="bg-white rounded-[28px] shadow-[0_24px_80px_rgba(0,0,0,0.18)] w-full max-w-sm overflow-hidden pointer-events-auto">
                <div className="p-7 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
                    <AlertTriangle size={24} className="text-red-500" />
                  </div>
                  <h3 className="text-[18px] font-extrabold text-slate-900 mb-2 tracking-tight">Supprimer l'utilisateur ?</h3>
                  <p className="text-slate-500 text-sm mb-1">Vous allez supprimer définitivement</p>
                  <p className="text-slate-800 text-sm font-bold mb-2">"{selectedUser?.fullName ?? 'cet utilisateur'}"</p>
                  <p className="text-[12px] text-slate-400 mb-7">Cette action est irréversible.</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleDeleteConfirm}
                      className="flex-1 py-3 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-2xl shadow-[0_4px_16px_rgba(239,68,68,0.35)] transition-all"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Wrap>
  );
};

function Wrap({ children }) {
  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .ua-wrap, .ua-wrap * { font-family: 'Plus Jakarta Sans', sans-serif; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>
      <div className="ua-wrap max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {children}
      </div>
    </div>
  );
}

export default UsersAdmin;