import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { axiosInstance } from "../../lib/axios";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/admin/analytics");
        setAnalytics(data);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const reservationTrendData = useMemo(() => {
    if (!analytics?.monthlyReservations) return null;

    return {
      labels: analytics.monthlyReservations.map((item) => item.month),
      datasets: [
        {
          label: "Reservations",
          data: analytics.monthlyReservations.map((item) => item.total),
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.2)",
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    };
  }, [analytics]);

  const reservationStatusData = useMemo(() => {
    if (!analytics?.reservationStatus) return null;

    const status = analytics.reservationStatus;
    return {
      labels: ["Pending", "Confirmed", "Cancelled", "Rejected"],
      datasets: [
        {
          data: [status.pending, status.confirmed, status.cancelled, status.rejected],
          backgroundColor: ["#f59e0b", "#16a34a", "#64748b", "#dc2626"],
          borderWidth: 0,
        },
      ],
    };
  }, [analytics]);

  const userRoleData = useMemo(() => {
    if (!analytics?.userRoles) return null;

    const roles = analytics.userRoles;
    return {
      labels: ["Players", "Owners", "Admins"],
      datasets: [
        {
          label: "Users",
          data: [roles.Player, roles.Owner, roles.Admin],
          backgroundColor: ["#14b8a6", "#8b5cf6", "#3b82f6"],
          borderRadius: 8,
        },
      ],
    };
  }, [analytics]);

  const citiesData = useMemo(() => {
    if (!analytics?.topCities) return null;

    return {
      labels: analytics.topCities.map((item) => item.city),
      datasets: [
        {
          label: "Stadiums",
          data: analytics.topCities.map((item) => item.count),
          backgroundColor: "#0f766e",
          borderRadius: 8,
        },
      ],
    };
  }, [analytics]);

  if (loading) {
    return <div className="p-6 text-slate-500">Loading dashboard analytics...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  const overview = analytics?.overview || {};

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Admin Analytics Dashboard</h1>
        <p className="text-slate-500 text-sm">Live platform overview with Chart.js analysis.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard title="Users" value={overview.users || 0} />
        <StatCard title="Stadiums" value={overview.stadiums || 0} />
        <StatCard title="Reservations" value={overview.reservations || 0} />
        <StatCard title="Messages" value={overview.messages || 0} />
        <StatCard title="Unread" value={overview.unreadMessages || 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Reservations (Last 6 Months)">
          {reservationTrendData ? (
            <Line data={reservationTrendData} options={{ responsive: true, maintainAspectRatio: false }} />
          ) : (
            <EmptyChartText />
          )}
        </ChartCard>

        <ChartCard title="Reservation Status">
          {reservationStatusData ? (
            <Doughnut data={reservationStatusData} options={{ responsive: true, maintainAspectRatio: false }} />
          ) : (
            <EmptyChartText />
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Users by Role">
          {userRoleData ? (
            <Bar data={userRoleData} options={{ responsive: true, maintainAspectRatio: false }} />
          ) : (
            <EmptyChartText />
          )}
        </ChartCard>

        <ChartCard title="Top Cities by Stadium Count">
          {citiesData && citiesData.labels.length > 0 ? (
            <Bar data={citiesData} options={{ responsive: true, maintainAspectRatio: false }} />
          ) : (
            <EmptyChartText text="No city data available yet." />
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/stadiums" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-lg font-bold text-slate-900 mb-1">Stadiums</p>
          <p className="text-sm text-slate-600">Manage all stadium records.</p>
        </Link>
        <Link to="/users" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-lg font-bold text-slate-900 mb-1">Users</p>
          <p className="text-sm text-slate-600">Manage user accounts and roles.</p>
        </Link>
        <Link to="/messages" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-lg font-bold text-slate-900 mb-1">Messages</p>
          <p className="text-sm text-slate-600">Read contact and support messages.</p>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800 mb-4">{title}</h2>
      <div className="h-72">{children}</div>
    </div>
  );
}

function EmptyChartText({ text = "No analytics available yet." }) {
  return <div className="h-full flex items-center justify-center text-sm text-slate-500">{text}</div>;
}
