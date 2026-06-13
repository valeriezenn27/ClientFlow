import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckSquare, Clock, FileText } from 'lucide-react';
import { format } from 'date-fns';
import api from '../services/api';
import { Project, Task, TimeLog, Invoice, ProjectStatus, TaskStatus, InvoiceStatus } from '../types';

const statusColors: Record<ProjectStatus, string> = {
  PLANNING: 'badge bg-blue-100 text-blue-700',
  ACTIVE: 'badge bg-green-100 text-green-700',
  ON_HOLD: 'badge bg-amber-100 text-amber-700',
  COMPLETED: 'badge bg-gray-100 text-gray-600',
};

const taskColors: Record<TaskStatus, string> = {
  TODO: 'badge bg-gray-100 text-gray-600',
  IN_PROGRESS: 'badge bg-blue-100 text-blue-700',
  REVIEW: 'badge bg-amber-100 text-amber-700',
  DONE: 'badge bg-green-100 text-green-700',
};

const invoiceColors: Record<InvoiceStatus, string> = {
  DRAFT: 'badge bg-gray-100 text-gray-600',
  SENT: 'badge bg-blue-100 text-blue-700',
  PAID: 'badge bg-green-100 text-green-700',
  OVERDUE: 'badge bg-red-100 text-red-700',
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'tasks' | 'timelogs' | 'invoices'>('tasks');

  useEffect(() => {
    const load = async () => {
      const [p, t, tl, inv] = await Promise.all([
        api.get<Project>(`/projects/${id}`),
        api.get<Task[]>(`/tasks?projectId=${id}`),
        api.get<TimeLog[]>(`/timelogs?projectId=${id}`),
        api.get<Invoice[]>(`/invoices?projectId=${id}`),
      ]);
      setProject(p.data);
      setTasks(t.data);
      setTimeLogs(tl.data);
      setInvoices(inv.data);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) return <p className="text-gray-500">Project not found.</p>;

  const totalHours = timeLogs.reduce((sum, tl) => sum + Number(tl.hours), 0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="btn-ghost p-2">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">{project.name}</h2>
            <span className={statusColors[project.status]}>{project.status.replace('_', ' ')}</span>
          </div>
          <p className="text-sm text-gray-500">{project.client?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Tasks', value: tasks.length, icon: <CheckSquare size={18} className="text-indigo-600" />, bg: 'bg-indigo-50' },
          { label: 'Total Hours', value: `${totalHours.toFixed(1)}h`, icon: <Clock size={18} className="text-violet-600" />, bg: 'bg-violet-50' },
          { label: 'Invoices', value: invoices.length, icon: <FileText size={18} className="text-green-600" />, bg: 'bg-green-50' },
          { label: 'Hourly Rate', value: project.hourlyRate ? `$${project.hourlyRate}/h` : '—', icon: <FileText size={18} className="text-amber-600" />, bg: 'bg-amber-50' },
        ].map((s) => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.bg}`}>{s.icon}</div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {project.description && (
        <div className="card p-4">
          <p className="text-sm text-gray-700">{project.description}</p>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex border-b border-gray-200">
          {(['tasks', 'timelogs', 'invoices'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-3 text-sm font-medium capitalize transition-colors ${
                tab === t ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === 'timelogs' ? 'Time Logs' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'tasks' && (
          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="table-th">Title</th><th className="table-th">Assignee</th><th className="table-th">Priority</th><th className="table-th">Status</th><th className="table-th">Due</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="table-td font-medium">{t.title}</td>
                  <td className="table-td">{t.assignee?.name ?? '—'}</td>
                  <td className="table-td"><span className="badge bg-gray-100 text-gray-600">{t.priority}</span></td>
                  <td className="table-td"><span className={taskColors[t.status]}>{t.status.replace('_', ' ')}</span></td>
                  <td className="table-td">{t.dueDate ? format(new Date(t.dueDate), 'MMM d') : '—'}</td>
                </tr>
              ))}
            </tbody>
            {tasks.length === 0 && <tbody><tr><td colSpan={5} className="text-center text-gray-400 py-8">No tasks.</td></tr></tbody>}
          </table>
        )}

        {tab === 'timelogs' && (
          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="table-th">Date</th><th className="table-th">User</th><th className="table-th">Hours</th><th className="table-th">Notes</th><th className="table-th">Billable</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {timeLogs.map((tl) => (
                <tr key={tl.id} className="hover:bg-gray-50">
                  <td className="table-td">{format(new Date(tl.workDate), 'MMM d, yyyy')}</td>
                  <td className="table-td">{tl.user?.name ?? '—'}</td>
                  <td className="table-td font-medium">{Number(tl.hours)}h</td>
                  <td className="table-td text-gray-500">{tl.notes ?? '—'}</td>
                  <td className="table-td"><span className={tl.billable ? 'badge bg-green-100 text-green-700' : 'badge bg-gray-100 text-gray-500'}>{tl.billable ? 'Yes' : 'No'}</span></td>
                </tr>
              ))}
            </tbody>
            {timeLogs.length === 0 && <tbody><tr><td colSpan={5} className="text-center text-gray-400 py-8">No time logs.</td></tr></tbody>}
          </table>
        )}

        {tab === 'invoices' && (
          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="table-th">Invoice #</th><th className="table-th">Issue Date</th><th className="table-th">Due Date</th><th className="table-th">Amount</th><th className="table-th">Status</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="table-td font-medium">
                    <Link to={`/invoices/${inv.id}`} className="text-indigo-600 hover:underline">{inv.invoiceNumber}</Link>
                  </td>
                  <td className="table-td">{format(new Date(inv.issueDate), 'MMM d, yyyy')}</td>
                  <td className="table-td">{inv.dueDate ? format(new Date(inv.dueDate), 'MMM d, yyyy') : '—'}</td>
                  <td className="table-td font-medium">${Number(inv.totalAmount).toLocaleString()}</td>
                  <td className="table-td"><span className={invoiceColors[inv.status]}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
            {invoices.length === 0 && <tbody><tr><td colSpan={5} className="text-center text-gray-400 py-8">No invoices.</td></tr></tbody>}
          </table>
        )}
      </div>
    </div>
  );
}
