import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import api from '../services/api';
import { Task, Project, User, TaskStatus, TaskPriority } from '../types';
import toast from 'react-hot-toast';

const statusColors: Record<TaskStatus, string> = {
  TODO: 'badge bg-gray-100 text-gray-600',
  IN_PROGRESS: 'badge bg-blue-100 text-blue-700',
  REVIEW: 'badge bg-amber-100 text-amber-700',
  DONE: 'badge bg-green-100 text-green-700',
};

const priorityColors: Record<TaskPriority, string> = {
  LOW: 'badge bg-gray-100 text-gray-500',
  MEDIUM: 'badge bg-amber-100 text-amber-700',
  HIGH: 'badge bg-red-100 text-red-700',
};

const schema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  projectId: z.string().min(1, 'Project required'),
  assigneeId: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { priority: 'MEDIUM' } });

  const load = async () => {
    const [t, p, u] = await Promise.all([
      api.get<Task[]>('/tasks'),
      api.get<Project[]>('/projects'),
      api.get<User[]>('/users'),
    ]);
    setTasks(t.data);
    setProjects(p.data);
    setUsers(u.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: FormData) => {
    await api.post('/tasks', { ...data, status: 'TODO' });
    toast.success('Task created');
    setShowModal(false);
    load();
  };

  const updateStatus = async (id: string, status: TaskStatus) => {
    await api.patch(`/tasks/${id}/status`, { status });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const filtered = tasks.filter(
    (t) =>
      (statusFilter === 'ALL' || t.status === statusFilter) &&
      (t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.project?.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 justify-between flex-wrap">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9 w-56" placeholder="Search tasks…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'ALL')}>
            <option value="ALL">All statuses</option>
            {(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] as const).map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
        <button onClick={() => { reset(); setShowModal(true); }} className="btn-primary">
          <Plus size={16} /> New Task
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="table-th">Title</th>
                <th className="table-th">Project</th>
                <th className="table-th">Assignee</th>
                <th className="table-th">Priority</th>
                <th className="table-th">Due</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="table-td font-medium">{t.title}</td>
                  <td className="table-td text-gray-500">{t.project?.name ?? '—'}</td>
                  <td className="table-td">{t.assignee?.name ?? '—'}</td>
                  <td className="table-td"><span className={priorityColors[t.priority]}>{t.priority}</span></td>
                  <td className="table-td">{t.dueDate ? format(new Date(t.dueDate), 'MMM d') : '—'}</td>
                  <td className="table-td">
                    <select
                      value={t.status}
                      onChange={(e) => updateStatus(t.id, e.target.value as TaskStatus)}
                      className="text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] as const).map((s) => (
                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-400 py-12">No tasks found.</p>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Task</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input {...register('title')} className="input" />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <label className="label">Description</label>
                <textarea {...register('description')} className="input" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Project</label>
                  <select {...register('projectId')} className="input">
                    <option value="">Select…</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  {errors.projectId && <p className="text-red-500 text-xs mt-1">{errors.projectId.message}</p>}
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select {...register('priority')} className="input">
                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Assignee</label>
                  <select {...register('assigneeId')} className="input">
                    <option value="">Unassigned</option>
                    {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Due Date</label>
                  <input {...register('dueDate')} type="date" className="input" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating…' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
