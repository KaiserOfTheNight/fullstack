import { useState, useEffect } from 'react';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { axiosInstance } from '../../lib/axios';
import { Loader, TrendingUp, PieChart, Building2, Grid3x3, CheckCircle2, Clock3, Calendar, MapPin, ChevronRight, AlertCircle } from 'lucide-react';

Chart.register(...registerables);

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
};

// Staggered fade-in hook
const useStagger = (count, baseDelay = 80) =>
  Array.from({ length: count }, (_, i) => i * baseDelay);

export default function OwnerDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/stadium/owner/stadiums/reservations');
        if (!response.data?.success) throw new Error(response.data?.message || 'Échec de récupération des données');
        setStats(response.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
        setTimeout(() => setMounted(true), 50);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-orange-100 animate-ping" />
          <div className="absolute inset-0 rounded-full border-2 border-t-orange-500 animate-spin" />
          <div className="absolute inset-2 rounded-full bg-orange-50 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-[0.18em] uppercase text-slate-400">Chargement</p>
          <p className="text-slate-600 text-sm mt-1 font-light">Récupération des données…</p>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center p-6">
      <div className="max-w-sm w-full bg-white rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.08)] p-10 text-center border border-slate-100">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 flex items-center justify-center mb-5">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2 tracking-tight">Une erreur s'est produite</h3>
        <p className="text-slate-500 text-sm mb-7 leading-relaxed">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 px-6 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition-colors duration-200 tracking-wide"
        >
          Réessayer
        </button>
      </div>
    </div>
  );

  if (!stats) return (
    <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center p-6">
      <div className="max-w-sm w-full bg-white rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.08)] p-10 text-center border border-slate-100">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-50 flex items-center justify-center mb-5">
          <Grid3x3 className="w-7 h-7 text-slate-300" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">Aucune donnée</h3>
        <p className="text-slate-400 text-sm">Vos statistiques apparaîtront ici.</p>
      </div>
    </div>
  );

  // ── Chart configs ──
  const statusData = {
    labels: ['Confirmées', 'En attente', 'Rejetées', 'Annulées'],
    datasets: [{
      data: [stats.confirmed, stats.pending, stats.rejected, stats.cancelled],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#94a3b8'],
      borderColor: ['#fff', '#fff', '#fff', '#fff'],
      borderWidth: 3,
      hoverBorderWidth: 4,
    }]
  };

  const dailyData = {
    labels: stats.dailyTrends.map(d => formatDate(d.date)),
    datasets: [{
      label: 'Réservations',
      data: stats.dailyTrends.map(d => d.count),
      borderColor: '#f57319',
      backgroundColor: (ctx) => {
        const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, 'rgba(245,115,25,0.18)');
        gradient.addColorStop(1, 'rgba(245,115,25,0)');
        return gradient;
      },
      tension: 0.45,
      fill: true,
      pointBackgroundColor: '#f57319',
      pointBorderColor: '#fff',
      pointBorderWidth: 2.5,
      pointRadius: 5,
      pointHoverRadius: 7,
    }]
  };

  const baseChartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 20, usePointStyle: true, font: { size: 12, weight: '500' }, color: '#64748b' }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { size: 13, weight: '700' },
        bodyFont: { size: 12 },
        padding: 12, cornerRadius: 10, boxPadding: 6,
        borderColor: 'rgba(245,115,25,0.25)', borderWidth: 1,
      }
    },
    animation: { duration: 1200, easing: 'easeOutQuart' }
  };

  const lineOpts = {
    ...baseChartOpts,
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } }
    }
  };

  const cards = [
    { title: "Complexes", value: stats.complexes.length, icon: Building2, accent: 'text-violet-600', bg: 'bg-violet-50', bar: 'bg-violet-500', ring: 'ring-violet-100' },
    { title: "Terrains", value: stats.totalTerrains, icon: Grid3x3, accent: 'text-sky-600', bg: 'bg-sky-50', bar: 'bg-sky-500', ring: 'ring-sky-100' },
    { title: "Confirmées", value: stats.confirmed, icon: CheckCircle2, accent: 'text-emerald-600', bg: 'bg-emerald-50', bar: 'bg-emerald-500', ring: 'ring-emerald-100' },
    { title: "En attente", value: stats.pending, icon: Clock3, accent: 'text-orange-600', bg: 'bg-orange-50', bar: 'bg-orange-500', ring: 'ring-orange-100' },
  ];

  const statusMeta = {
    confirmed: { label: 'Confirmée', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    pending:   { label: 'En attente', cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
    rejected:  { label: 'Rejetée', cls: 'bg-red-50 text-red-600 ring-1 ring-red-200' },
    cancelled: { label: 'Annulée', cls: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200' },
  };

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      {/* ── Font import via style tag ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        .font-display { font-family: 'Playfair Display', Georgia, serif; }
        .font-body { font-family: 'DM Sans', sans-serif; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slideUp 0.55s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>

      <div className="font-body max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Page heading ── */}
        <div className="animate-slide-up" style={{ animationDelay: '0ms' }}>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-orange-500 mb-1">Vue d'ensemble</p>
          <h1 className="font-display text-3xl md:text-4xl text-slate-900 leading-tight">Tableau de bord</h1>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => (
            <div
              key={i}
              className="animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_28px_rgba(0,0,0,0.09)] transition-all duration-300 hover:-translate-y-0.5 p-5 group overflow-hidden relative"
              style={{ animationDelay: `${80 + i * 70}ms` }}
            >
              {/* Decorative background blob */}
              <div className={`absolute -right-4 -top-4 w-20 h-20 rounded-full ${c.bg} opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />

              <div className="relative">
                <div className={`inline-flex p-2.5 rounded-xl ${c.bg} ring-4 ${c.ring} mb-4`}>
                  <c.icon size={18} className={c.accent} />
                </div>
                <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-400 mb-1">{c.title}</p>
                <p className={`font-display text-4xl font-bold ${c.accent} leading-none`}>{c.value}</p>
                {/* Bottom accent bar */}
                <div className={`mt-4 h-1 w-8 rounded-full ${c.bar} group-hover:w-14 transition-all duration-300`} />
              </div>
            </div>
          ))}
        </div>

        {/* ── Charts row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Line chart – wider */}
          <div
            className="animate-slide-up lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_28px_rgba(0,0,0,0.09)] transition-all duration-300 p-6"
            style={{ animationDelay: '380ms' }}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 mb-1">Analyse</p>
                <h2 className="font-display text-xl text-slate-800">Tendance quotidienne</h2>
              </div>
              <div className="p-2 rounded-xl bg-orange-50 ring-4 ring-orange-50">
                <TrendingUp size={18} className="text-orange-500" />
              </div>
            </div>
            <div className="h-64">
              <Line data={dailyData} options={lineOpts} />
            </div>
          </div>

          {/* Doughnut chart */}
          <div
            className="animate-slide-up lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_28px_rgba(0,0,0,0.09)] transition-all duration-300 p-6"
            style={{ animationDelay: '450ms' }}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 mb-1">Répartition</p>
                <h2 className="font-display text-xl text-slate-800">Statuts</h2>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50 ring-4 ring-emerald-50">
                <PieChart size={18} className="text-emerald-500" />
              </div>
            </div>
            <div className="h-64">
              <Doughnut data={statusData} options={baseChartOpts} />
            </div>
          </div>
        </div>

        {/* ── Complexes table ── */}
        <div
          className="animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_28px_rgba(0,0,0,0.09)] transition-all duration-300 overflow-hidden"
          style={{ animationDelay: '520ms' }}
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 mb-1">Gestion</p>
              <h2 className="font-display text-xl text-slate-800">Vos complexes</h2>
            </div>
            <div className="p-2 rounded-xl bg-violet-50 ring-4 ring-violet-50">
              <Building2 size={18} className="text-violet-500" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Complexe</th>
                  <th className="px-6 py-3.5 text-right text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Terrains</th>
                  <th className="px-6 py-3.5 text-right text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Réservations</th>
                </tr>
              </thead>
              <tbody>
                {stats.complexes.map((complex, i) => (
                  <tr
                    key={complex.id}
                    className="group border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
                          <MapPin size={14} className="text-violet-500" />
                        </div>
                        <span className="text-sm font-semibold text-slate-800 group-hover:text-violet-700 transition-colors">{complex.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium text-slate-600">{complex.terrains}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-bold text-slate-800">{complex.reservations}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Recent reservations ── */}
        <div
          className="animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_28px_rgba(0,0,0,0.09)] transition-all duration-300 overflow-hidden"
          style={{ animationDelay: '590ms' }}
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 mb-1">Activité</p>
              <h2 className="font-display text-xl text-slate-800">Réservations récentes</h2>
            </div>
            <div className="p-2 rounded-xl bg-orange-50 ring-4 ring-orange-50">
              <Calendar size={18} className="text-orange-500" />
            </div>
          </div>

          {stats.recentReservations.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                <Calendar size={22} className="text-slate-300" />
              </div>
              <p className="font-medium text-slate-500 text-sm">Aucune réservation récente</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="px-6 py-3.5 text-left text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Date</th>
                    <th className="px-6 py-3.5 text-left text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Heure</th>
                    <th className="hidden md:table-cell px-6 py-3.5 text-left text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Complexe</th>
                    <th className="px-6 py-3.5 text-right text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentReservations.map((res, i) => {
                    const meta = statusMeta[res.status] || statusMeta.cancelled;
                    return (
                      <tr
                        key={i}
                        className="group border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors duration-150 cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-slate-800 group-hover:text-orange-600 transition-colors">{res.date}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500 font-medium">{res.timeSlot}</td>
                        <td className="hidden md:table-cell px-6 py-4 text-sm text-slate-500 font-medium">{res.stadium?.name || '—'}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}