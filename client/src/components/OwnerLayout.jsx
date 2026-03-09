import React, { useContext, useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Home, MapPin, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../lib/axios';

const OwnerLayout = () => {
  const { user, setUser } = useContext(AuthContext);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
      setUser(null);
      toast.success("You have successfully logged out");
    } catch (error) {
      console.error("Logout failed", error);
      toast.error("Error while logging out. Please try again");
    }
  };

  const navItems = [
    { path: "/", icon: Home, label: "Dashboard" },
    { path: "/stadiums", icon: MapPin, label: "My Stadiums" },
  ];

  const isActive = (path) => location.pathname === path;

  const NavItem = ({ item, onClick, showLabel = true }) => (
    <Link
      to={item.path}
      onClick={onClick}
      title={!showLabel ? item.label : undefined}
      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 overflow-hidden
        ${isActive(item.path)
          ? 'bg-orange-50 text-orange-600'
          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
    >
      {isActive(item.path) && (
        <span className="absolute left-0 top-[22%] bottom-[22%] w-0.5 rounded-r-full bg-orange-500" />
      )}
      <item.icon size={18} className="shrink-0" />
      {showLabel && <span className="whitespace-nowrap">{item.label}</span>}
    </Link>
  );

  const sidebarWidth = sidebarCollapsed ? 'w-[72px]' : 'w-60';
  const mainMargin = isMobile ? 'ml-0' : sidebarCollapsed ? 'ml-[72px]' : 'ml-60';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">

      {/* ── Desktop Sidebar ── */}
      {!isMobile && (
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 shadow-sm transition-all duration-300 overflow-hidden ${sidebarWidth}`}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 px-4 py-5 min-h-[72px] border-b border-slate-100">
            <div className="shrink-0 w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center font-extrabold text-[13px] text-white shadow-[0_2px_12px_rgba(249,115,22,0.35)]">
              AP
            </div>
            {!sidebarCollapsed && (
              <div>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 leading-none mb-0.5">Owner</p>
                <p className="text-[15px] font-bold tracking-tight text-slate-800 leading-none">Panel</p>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 flex flex-col gap-1 p-3 pt-4">
            {!sidebarCollapsed && (
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 px-2 pb-2">
                Menu
              </p>
            )}
            {navItems.map((item) => (
              <NavItem key={item.path} item={item} showLabel={!sidebarCollapsed} />
            ))}
          </nav>

          {/* Footer */}
          <div className="p-3 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all duration-200 overflow-hidden"
            >
              <LogOut size={18} className="shrink-0" />
              {!sidebarCollapsed && <span className="whitespace-nowrap">Logout</span>}
            </button>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-orange-500 hover:bg-orange-50 hover:border-orange-200 transition-all duration-200"
            >
              {sidebarCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>
        </aside>
      )}

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {isMobile && mobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-[200] flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <motion.aside
              className="relative z-10 w-72 flex flex-col bg-white border-r border-slate-200 shadow-xl"
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center font-extrabold text-[13px] text-white shadow-[0_2px_12px_rgba(249,115,22,0.35)]">
                    AP
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 mb-0.5">Owner</p>
                    <p className="text-[15px] font-bold text-slate-800 leading-none">Panel</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Nav */}
              <nav className="flex-1 flex flex-col gap-1 p-3 pt-4">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 px-2 pb-2">
                  Menu
                </p>
                {navItems.map((item) => (
                  <NavItem key={item.path} item={item} onClick={() => setMobileMenuOpen(false)} />
                ))}
              </nav>

              {/* Logout */}
              <div className="p-3 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <div className={`flex flex-col flex-1 min-h-screen transition-all duration-300 ${mainMargin}`}>

        {/* Topbar */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-6 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3">
            {isMobile && (
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
              >
                <Menu size={17} />
              </button>
            )}
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.6)]" />
            <h1 className="font-bold text-[17px] tracking-tight text-slate-800">
              {navItems.find((item) => item.path === location.pathname)?.label || 'Owner Dashboard'}
            </h1>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50">
              <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(249,115,22,0.3)]">
                {(user.name || user.email || 'O')[0].toUpperCase()}
              </div>
              <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {user.name || user.email || 'Owner'}
              </span>
            </div>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 pb-24 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* ── Mobile Bottom Bar ── */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center gap-1 bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-[0_-1px_8px_rgba(0,0,0,0.06)] px-4 py-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl text-[10px] font-semibold tracking-wide transition-all duration-200
                ${isActive(item.path)
                  ? 'text-orange-500'
                  : 'text-slate-400 hover:text-slate-600'}`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 flex-1 py-2 rounded-xl text-[10px] font-semibold tracking-wide text-slate-400 hover:text-red-500 transition-all duration-200"
          >
            <LogOut size={20} />
            Logout
          </button>
        </nav>
      )}
    </div>
  );
};

export default OwnerLayout;