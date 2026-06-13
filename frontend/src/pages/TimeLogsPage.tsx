import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import api from '../services/api';
import { TimeLog, Project } from '../types';
import toast from 'react-hot-toast';

const schema = z.object({
  projectId: z.string().min(1, 'Project required'),
  taskId: z.string().optional(),
  hours: z.coerce.number().min(0.1).max(24),
  workDate: z.string().min(1, 'Date required'),
  notes: z.string().optional(),
  billable: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function TimeLogsPage() {
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const load = async () => {
    const [tl, p] = await Promise.all([
      api.get<TimeLog[]>('/timelogs'),
      api.get<Project[]>('/projects'),
    ]);
    setLogs(tl.data);
    setProjects(p.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: FormData) => {
    await api.post('/timelogs', data);
    toast.success('Time log added');
    setShowModal(false);
    load();
  };

  const filtered = logs.filter(
    (l) =>
      l.project?.name.toLowerCase().includes(search.toLowerCase()) ||
      l.user?.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalHours = filtered.reduce((sum, l) => sum + Number(l.hours), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9 w-60" placeholder="Search logs…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {filtered.length > 0 && (
            <span className="text-sm text-gray-500">
              <strong className="text-gray-900">{totalHours.toFixed(1)}h</strong> total
            </span>
          )}
        </div>
        <button onClick={() => { reset({ billable: true, workDate: format(new Date(), 'yyyy-MM-dd') }); setShowModal(true); }} className="btn-primary">
          <Plus size={16} /> Log Time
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
                <th className="table-th">Date</th>
                <th className="table-th">Project</th>
                <th className="table-th">User</th>
                <th className="table-th">Hours</th>
                <th className="table-th">Notes</th>
                <th className="table-th">Billable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="table-td">{format(new Date(l.workDate), 'MMM d, yyyy')}</td>
                  <td className="table-td">{l.project?.name ?? '—'}</td>
                  <td className="table-td">{l.user?.name ?? '—'}</td>
                  <td className="table-td font-medium">{Number(l.hours)}h</td>
                  <td className="table-td text-gray-500 max-w-xs truncate">{l.notes ?? '—'}</td>
                  <td className="table-td">
                    <span className={l.billable ? 'badge bg-green-100 text-green-700' : 'badge bg-gray-100 text-gray-500'}>
                      {l.billable ? 'Billable' : 'Non-billable'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-400 py-12">No time logs found.</p>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">Log Time</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                  <label className="label">Hours</label>
                  <input {...register('hours')} type="number" step="0.5" className="input" />
                  {errors.hours && <p className="text-red-500 text-xs mt-1">{errors.hours.message}</p>}
                </div>
              </div>
              <div>
                <label className="label">Work Date</label>
                <input {...register('workDate')} type="date" className="input" />
                {errors.workDate && <p className="text-red-500 text-xs mt-1">{errors.workDate.message}</p>}
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea {...register('notes')} className="input" rows={2} />
              </div>
              <div className="flex items-center gap-2">
                <input {...register('billable')} type="checkbox" id="billable" className="w-4 h-4 rounded text-indigo-600" />
                <label htmlFor="billable" className="text-sm text-gray-700">Billable</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
