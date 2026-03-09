import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../../lib/axios';
import { motion } from 'framer-motion';
import {
  User, ArrowLeft, Loader2, ChevronDown,
  Mail, Phone, MapPin, Shield, CheckCircle2
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const CITIES = ['El Jadida', 'Casablanca', 'Agadir', 'Fes', 'Marrakech', 'Rabat', 'Tangier'];
const ROLES  = ['Player', 'Owner', 'Admin'];

const roleMeta = {
  Admin:  { cls: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200' },
  Owner:  { cls: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200' },
  Player: { cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
};

const UpdateUser = () => {
  const navigate   = useNavigate();
  // ── FIX: read the user ID from the URL instead of relying on a prop ──
  const { userId, id } = useParams();
  const targetUserId = userId || id;

  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', city: '', role: 'Player'
  });
  const [fetchLoading, setFetchLoading] = useState(true);
  const [loading,      setLoading]      = useState(false);
  const [success,      setSuccess]      = useState(false);

  // ── Fetch the user on mount using the URL param ──
  useEffect(() => {
    if (!targetUserId) {
      setFetchLoading(false);
      toast.error("User id is missing from URL");
      navigate('/users');
      return;
    }
    (async () => {
      try {
        setFetchLoading(true);
        const { data } = await axiosInstance.get(`/admin/users/${targetUserId}`);
        setFormData({
          fullName: data.fullName || '',
          email:    data.email    || '',
          phone:    data.phone    || '',
          city:     data.city     || '',
          role:     data.role     || 'Player',
        });
      } catch (err) {
        toast.error("Impossible de charger l'utilisateur");
        navigate(-1);
      } finally {
        setFetchLoading(false);
      }
    })();
  }, [targetUserId, navigate]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setLoading(true);
      await axiosInstance.put(`/admin/users/${targetUserId}`, formData);
      setSuccess(true);
      toast.success('Utilisateur mis à jour');
      setTimeout(() => navigate('/users'), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  const isValid = formData.fullName.trim() && formData.email.trim();
  const currentMeta = roleMeta[formData.role] || roleMeta.Player;

  /* ── Fetch loading skeleton ── */
  if (fetchLoading) return (
    <Wrap>
      <div className="flex flex-col items-center gap-5 py-24">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-[3px] border-blue-100" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-blue-600 animate-spin" />
          <div className="absolute inset-[5px] rounded-full bg-blue-50 flex items-center justify-center">
            <User size={16} className="text-blue-600" />
          </div>
        </div>
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-blue-500">Chargement</p>
      </div>
    </Wrap>
  );

  return (
    <Wrap>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-blue-500 mb-1.5">Administration</p>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">Modifier l'utilisateur</h1>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft size={15} />
            Retour
          </button>
        </div>

        {/* ── Card ── */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.07)] overflow-hidden">

          {/* Top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-blue-400 to-violet-400" />

          {/* User identity strip */}
          <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100 bg-slate-50/50">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-[16px] font-extrabold text-white shadow-[0_2px_12px_rgba(37,99,235,0.3)]">
              {(formData.fullName || '?')[0].toUpperCase()}
            </div>
            <div>
              <p className="text-[15px] font-extrabold text-slate-900 leading-none mb-1">
                {formData.fullName || 'Utilisateur'}
              </p>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${currentMeta.cls}`}>
                {formData.role}
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

              {/* Full Name */}
              <Field label="Nom complet" required icon={<User size={15} />}>
                <input
                  type="text" name="fullName" value={formData.fullName}
                  onChange={handleChange} required placeholder="Mohammed Alami"
                  className={inputCls}
                />
              </Field>

              {/* Email */}
              <Field label="Email" required icon={<Mail size={15} />}>
                <input
                  type="email" name="email" value={formData.email}
                  onChange={handleChange} required placeholder="m.alami@exemple.com"
                  className={inputCls}
                />
              </Field>

              {/* Phone */}
              <Field label="Téléphone" icon={<Phone size={15} />}>
                <input
                  type="tel" name="phone" value={formData.phone}
                  onChange={handleChange} placeholder="+212 6 12 34 56 78"
                  className={inputCls}
                />
              </Field>

              {/* City */}
              <Field label="Ville" icon={<MapPin size={15} />}>
                <div className="relative">
                  <select name="city" value={formData.city} onChange={handleChange}
                    className={`${inputCls} appearance-none pr-9`}>
                    <option value="">Sélectionner une ville</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </Field>

              {/* Role */}
              <Field label="Rôle" required icon={<Shield size={15} />}>
                <div className="relative">
                  <select name="role" value={formData.role} onChange={handleChange}
                    className={`${inputCls} appearance-none pr-9`}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </Field>

            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={loading}
                className="px-6 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={loading || !isValid || success}
                className={`inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold text-white rounded-2xl transition-all duration-200
                  ${success
                    ? 'bg-emerald-500 shadow-[0_4px_16px_rgba(16,185,129,0.35)]'
                    : isValid && !loading
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:-translate-y-0.5'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
              >
                {success ? (
                  <><CheckCircle2 size={16} /> Enregistré !</>
                ) : loading ? (
                  <><Loader2 size={16} className="animate-spin" /> Enregistrement…</>
                ) : (
                  <><User size={16} /> Mettre à jour</>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </Wrap>
  );
};

/* ── Shared field wrapper ── */
const inputCls = "w-full px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all placeholder-slate-400";

const Field = ({ label, required, icon, children }) => (
  <div>
    <label className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-2">
      <span className="text-slate-300">{icon}</span>
      {label}
      {required && <span className="text-orange-400 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

/* ── Page wrapper ── */
function Wrap({ children }) {
  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .uu-wrap, .uu-wrap * { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>
      <div className="uu-wrap max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {children}
      </div>
    </div>
  );
}

export default UpdateUser;
