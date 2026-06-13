import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Users, FolderKanban, CheckSquare, FileText, Clock, TrendingUp } from 'lucide-react';
import api from '../services/api';
import { DashboardStats, ChartDataPoint } from '../types';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

const StatCard = ({ label, value, icon, color }: StatCardProps) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenueData, setRevenueData] = useState<ChartDataPoint[]>([]);
  const [hoursData, setHoursData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, r, h] = await Promise.all([
          api.get<DashboardStats>('/dashboard/stats'),
          api.get<ChartDataPoint[]>('/dashboard/revenue-chart'),
          api.get<ChartDataPoint[]>('/dashboard/hours-chart'),
        ]);
        setStats(s.data);
        setRevenueData(r.data);
        setHoursData(h.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Clients" value={stats?.totalClients ?? 0} icon={<Users size={22} className="text-indigo-600" />} color="bg-indigo-50" />
        <StatCard label="Projects" value={stats?.totalProjects ?? 0} icon={<FolderKanban size={22} className="text-violet-600" />} color="bg-violet-50" />
        <StatCard label="Open Tasks" value={stats?.openTasks ?? 0} icon={<CheckSquare size={22} className="text-amber-600" />} color="bg-amber-50" />
        <StatCard label="Done Tasks" value={stats?.completedTasks ?? 0} icon={<CheckSquare size={22} className="text-green-600" />} color="bg-green-50" />
        <StatCard label="Unpaid Invoices" value={stats?.unpaidInvoices ?? 0} icon={<FileText size={22} className="text-red-600" />} color="bg-red-50" />
        <StatCard label="Billable Hours" value={(stats?.totalBillableHours ?? 0).toFixed(1)} icon={<Clock size={22} className="text-cyan-600" />} color="bg-cyan-50" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-indigo-600" />
            <h3 className="font-semibold text-gray-900">Revenue by Project</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="project" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-indigo-600" />
            <h3 className="font-semibold text-gray-900">Hours by Project</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={hoursData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="project" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v}h`, 'Hours']} />
              <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
