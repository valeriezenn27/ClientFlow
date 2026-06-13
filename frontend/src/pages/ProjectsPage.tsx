import { useEffect, useState } from 'react';
import { Plus, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import { Project, Client, ProjectStatus } from '../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const statusColors: Record<ProjectStatus, string> = {
  PLANNING: 'badge bg-blue-100 text-blue-700',
  ACTIVE: 'badge bg-green-100 text-green-700',
  ON_HOLD: 'badge bg-amber-100 text-amber-700',
  COMPLETED: 'badge bg-gray-100 text-gray-600',
};

const schema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  clientId: z.string().min(1, 'Client required'),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.coerce.number().min(0).optional(),
  hourlyRate: z.coerce.number().min(0).optional(),
});
type FormData = z.infer<typeof schema>;

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { status: 'PLANNING' } });

  const load = async () => {
    const [p, c] = await Promise.all([
      api.get<Project[]>('/projects'),
      api.get<Client[]>('/clients'),
    ]);
    setProjects(p.data);
    setClients(c.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: FormData) => {
    await api.post('/projects', data);
    toast.success('Project created');
    setShowModal(false);
    load();
  };

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.client?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9 w-64" placeholder="Search projects…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => { reset(); setShowModal(true); }} className="btn-primary">
          <Plus size={16} /> New Project
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{p.name}</h3>
                  <p className="text-sm text-gray-500">{p.client?.name}</p>
                </div>
                <span className={statusColors[p.status]}>{p.status.replace('_', ' ')}</span>
              </div>
              {p.description && <p className="text-sm text-gray-600 mb-3 line-clamp-2">{p.description}</p>}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{p._count?.tasks ?? 0} tasks · {p._count?.timeLogs ?? 0} logs</span>
                {p.budget && <span>${Number(p.budget).toLocaleString()}</span>}
              </div>
              {(p.startDate || p.endDate) && (
                <p className="text-xs text-gray-400 mt-1">
                  {p.startDate ? format(new Date(p.startDate), 'MMM d, yyyy') : '—'} →{' '}
                  {p.endDate ? format(new Date(p.endDate), 'MMM d, yyyy') : 'Ongoing'}
                </p>
              )}
              <Link to={`/projects/${p.id}`} className="mt-3 flex items-center gap-1 text-xs text-indigo-600 font-medium hover:text-indigo-700">
                View details <ExternalLink size={12} />
              </Link>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-gray-400 col-span-full text-center py-12">No projects found.</p>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">New Project</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input {...register('name')} className="input" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="label">Description</label>
                <textarea {...register('description')} className="input" rows={3} />
              </div>
              <div>
                <label className="label">Client</label>
                <select {...register('clientId')} className="input">
                  <option value="">Select client…</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.clientId && <p className="text-red-500 text-xs mt-1">{errors.clientId.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Status</label>
                  <select {...register('status')} className="input">
                    {(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED'] as const).map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Hourly Rate ($)</label>
                  <input {...register('hourlyRate')} type="number" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Date</label>
                  <input {...register('startDate')} type="date" className="input" />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input {...register('endDate')} type="date" className="input" />
                </div>
              </div>
              <div>
                <label className="label">Budget ($)</label>
                <input {...register('budget')} type="number" className="input" />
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
