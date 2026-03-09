import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LogOut, Home, PlusCircle, Users, MessageSquare,
  ChevronLeft, ChevronRight, Bell, Search,
  LayoutDashboard, Shield, X, Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../lib/axios';

const AdminLayout = () => {
  const { user, setUser } = useContext(AuthContext);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const notifRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
      setUser(null);
      toast.success("Déconnexion réussie");
    } catch {
      toast.error("Erreur lors de la déconnexion");
    }
  };

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard", section: "main" },
    { path: "/stadiums", icon: Shield, label: "Complexes", section: "main" },
    { path: "/messages", icon: MessageSquare, label: "Messages", section: "main" },
    { path: "/create-stadium", icon: PlusCircle, label: "Creer un complexe", section: "manage" },
    { path: "/users", icon: Users, label: "Utilisateurs", section: "manage" },
    { path: "/create-user", icon: PlusCircle, label: "Creer un utilisateur", section: "manage" },
  ];

  const isActive = (p) => location.pathname === p;
  const pageTitle = navItems.find(n => n.path === location.pathname)?.label || 'Admin Dashboard';
  const initials = (user?.name || 'A')[0].toUpperCase();

  /* ── Shared sidebar content ── */
  const SidebarContent = ({ show }) => (
    <>
      {/* Logo */}
      <div className={`flex items-center gap-3 border-b border-slate-100 px-5 py-6 min-h-[76px] ${!show ? 'justify-center' : ''}`}>
        <div className="shrink-0 w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-[13px] text-white shadow-[0_2px_12px_rgba(16,70,169,0.4)]">
          AP
        </div>
        {show && (
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400 leading-none mb-0.5">Admin</p>
            <p className="text-[15px] font-extrabold text-slate-900 leading-none tracking-tight">Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
        {['main', 'manage'].map(section => (
          <div key={section}>
            {show && (
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400 px-2 mb-2">
                {section === 'main' ? 'Principal' : 'Gestion'}
              </p>
            )}
            <div className="space-y-0.5">
              {navItems.filter(n => n.section === section).map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  title={!show ? item.label : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 overflow-hidden
                    ${isActive(item.path)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    } ${!show ? 'justify-center' : ''}`}
                >
                  {isActive(item.path) && (
                    <span className="absolute left-0 top-[20%] bottom-[20%] w-0.5 rounded-r-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
                  )}
                  <item.icon size={17} className="shrink-0" />
                  {show && <span className="truncate">{item.label}</span>}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout + collapse */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all duration-200 ${!show ? 'justify-center' : ''}`}
        >
          <LogOut size={17} className="shrink-0" />
          {show && <span>Déconnexion</span>}
        </button>

        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center w-full p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all duration-200"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        )}
      </div>
    </>
  );

  const sidebarW = collapsed ? 'w-[72px]' : 'w-64';
  const mainML  = isMobile ? 'ml-0' : collapsed ? 'ml-[72px]' : 'ml-64';

  return (
    <div className="flex min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .admin-layout { font-family: 'Plus Jakarta Sans', sans-serif; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.45s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>

      {/* ── Desktop sidebar ── */}
      {!isMobile && (
        <aside className={`admin-layout fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 shadow-[2px_0_20px_rgba(0,0,0,0.04)] transition-all duration-300 overflow-hidden ${sidebarW}`}>
          <SidebarContent show={!collapsed} />
        </aside>
      )}

      {/* ── Mobile drawer ── */}
      <AnimatePresence>
        {isMobile && mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[200] flex"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside
              className="admin-layout relative z-10 w-72 flex flex-col bg-white border-r border-slate-200 shadow-xl"
              initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all z-10"
              >
                <X size={15} />
              </button>
              <SidebarContent show={true} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <div className={`admin-layout flex flex-col flex-1 min-h-screen transition-all duration-300 ${mainML}`}>

        {/* Topbar */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-5 md:px-7 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Left */}
          <div className="flex items-center gap-3">
            {isMobile && (
              <button
                onClick={() => setMobileOpen(true)}
                className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all"
              >
                <Menu size={17} />
              </button>
            )}
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shadow-[0_0_6px_rgba(37,99,235,0.7)]" />
            <h1 className="font-extrabold text-[17px] tracking-tight text-slate-900">{pageTitle}</h1>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus-within:border-blue-400 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.08)] transition-all">
              <Search size={14} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Rechercher…"
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-36 font-medium"
              />
            </div>

            {/* Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all"
              >
                <Bell size={16} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-white" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-slate-100 overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-800">Notifications</p>
                      <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">0 nouvelle</span>
                    </div>
                    <div className="px-5 py-8 text-center">
                      <Bell size={28} className="text-slate-200 mx-auto mb-3" />
                      <p className="text-sm text-slate-400 font-medium">Aucune notification</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User chip */}
            <div className="flex items-center gap-2.5 pl-2.5 pr-4 py-1.5 rounded-full border border-slate-200 bg-slate-50">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-[11px] font-extrabold text-white shadow-[0_2px_8px_rgba(37,99,235,0.35)]">
                {initials}
              </div>
              <div className="hidden sm:block">
                <p className="text-[13px] font-bold text-slate-700 leading-none">{user?.name || 'Admin'}</p>
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wide leading-none mt-0.5">Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 md:p-7">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;



