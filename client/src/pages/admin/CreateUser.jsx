import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../../lib/axios';
import { motion } from 'framer-motion';
import {
  UserPlus, ArrowLeft, Eye, EyeOff,
  Loader2, CheckCircle2, ChevronDown,
  User, Crown, Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CITIES = ['El Jadida', 'Casablanca', 'Agadir', 'Fes', 'Marrakech', 'Rabat', 'Tangier'];

const ROLES = [
  { value: 'Player', icon: User,   active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  { value: 'Owner',  icon: Crown,  active: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200'   },
  { value: 'Admin',  icon: Shield, active: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'          },
];

const inp = (err) =>
  `w-full px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 border rounded-xl outline-none
   focus:bg-white focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all placeholder-slate-400
   ${err ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-400'}`;

const Field = ({ label, required, error, children }) => (
  <div>
    <label className="block text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-2">
      {label}{required && <span className="text-orange-400 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-[11px] font-semibold text-red-500">{error}</p>}
  </div>
);

const CreateUser = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', city: '',
    role: 'Player', password: '', confirmPassword: ''
  });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const [showCPwd, setShowCPwd] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (form.password.length < 6) e.password = 'Min. 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setLoading(true);
      const { confirmPassword, ...data } = form;
      await axiosInstance.post('/admin/users', data);
      setSuccess(true);
      setTimeout(() => { navigate('/admin/users'); toast.success('User created'); }, 1400);
    } catch (err) {
      if (err.response?.data?.message?.includes('email')) setErrors(p => ({ ...p, email: 'Email already taken' }));
      else toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const isValid = form.fullName && form.email && form.password && form.confirmPassword;

  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .cu * { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      <div className="cu max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22,1,0.36,1] }}>

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-blue-500 mb-1.5">Administration</p>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Créer un utilisateur</h1>
            </div>
            <button onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm">
              <ArrowLeft size={15} /> Retour
            </button>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.07)] overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-violet-400" />

            <form onSubmit={handleSubmit} className="p-8">

              {/* Personal info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <Field label="Nom complet" required error={errors.fullName}>
                  <input type="text" name="fullName" value={form.fullName} onChange={handleChange}
                    placeholder="Mohammed Alami" className={inp(errors.fullName)} />
                </Field>

                <Field label="Email" required error={errors.email}>
                  <input type="email" name="email" value={form.email} onChange={handleChange}
                    placeholder="m.alami@exemple.com" className={inp(errors.email)} />
                </Field>

                <Field label="Téléphone">
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                    placeholder="+212 6 12 34 56 78" className={inp(false)} />
                </Field>

                <Field label="Ville">
                  <div className="relative">
                    <select name="city" value={form.city} onChange={handleChange}
                      className={`${inp(false)} appearance-none pr-9 cursor-pointer`}>
                      <option value="">Sélectionner une ville</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </Field>
              </div>

              {/* Role */}
              <Field label="Rôle" required>
                <div className="grid grid-cols-3 gap-2.5 mt-1">
                  {ROLES.map(({ value, icon: Icon, active }) => (
                    <button key={value} type="button"
                      onClick={() => handleChange({ target: { name: 'role', value } })}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 text-[13px] font-bold transition-all duration-150
                        ${form.role === value
                          ? `${active} border-current`
                          : 'border-slate-200 text-slate-400 bg-slate-50 hover:border-slate-300 hover:text-slate-500'}`}>
                      <Icon size={13} />{value}
                    </button>
                  ))}
                </div>
              </Field>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-slate-100" />
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">Sécurité</p>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                <Field label="Mot de passe" required error={errors.password}>
                  <div className="relative">
                    <input type={showPwd ? 'text' : 'password'} name="password" value={form.password}
                      onChange={handleChange} placeholder="Min. 6 caractères"
                      className={`${inp(errors.password)} pr-10`} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </Field>

                <Field label="Confirmer" required error={errors.confirmPassword}>
                  <div className="relative">
                    <input type={showCPwd ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword}
                      onChange={handleChange} placeholder="Ressaisir le mot de passe"
                      className={`${inp(errors.confirmPassword)} pr-10`} />
                    <button type="button" onClick={() => setShowCPwd(!showCPwd)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showCPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    {form.confirmPassword && form.password === form.confirmPassword && (
                      <CheckCircle2 size={13} className="absolute right-9 top-1/2 -translate-y-1/2 text-emerald-500" />
                    )}
                  </div>
                </Field>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button type="button" onClick={() => navigate(-1)} disabled={loading}
                  className="px-6 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors disabled:opacity-50">
                  Annuler
                </button>
                <button type="submit" disabled={loading || !isValid || success}
                  className={`inline-flex items-center gap-2 px-7 py-3 text-sm font-bold text-white rounded-2xl transition-all duration-200
                    ${success
                      ? 'bg-emerald-500 shadow-[0_4px_16px_rgba(16,185,129,0.35)]'
                      : isValid && !loading
                        ? 'bg-blue-600 hover:bg-blue-700 shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:-translate-y-0.5'
                        : 'bg-slate-300 cursor-not-allowed'}`}>
                  {success   ? <><CheckCircle2 size={15} /> Créé !</>
                  : loading  ? <><Loader2 size={15} className="animate-spin" /> Création…</>
                  :            <><UserPlus size={15} /> Créer l'utilisateur</>}
                </button>
              </div>

            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateUser;