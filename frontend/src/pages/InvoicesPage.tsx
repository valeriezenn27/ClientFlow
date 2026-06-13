import { useEffect, useState } from 'react';
import { Plus, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import api from '../services/api';
import { Invoice, Client, Project, InvoiceStatus } from '../types';
import toast from 'react-hot-toast';

const statusColors: Record<InvoiceStatus, string> = {
  DRAFT: 'badge bg-gray-100 text-gray-600',
  SENT: 'badge bg-blue-100 text-blue-700',
  PAID: 'badge bg-green-100 text-green-700',
  OVERDUE: 'badge bg-red-100 text-red-700',
};

const schema = z.object({
  invoiceNumber: z.string().min(1, 'Required'),
  clientId: z.string().min(1, 'Client required'),
  projectId: z.string().optional(),
  issueDate: z.string().min(1, 'Required'),
  dueDate: z.string().optional(),
  totalAmount: z.coerce.number().min(0),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'ALL'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const load = async () => {
    const [inv, c, p] = await Promise.all([
      api.get<Invoice[]>('/invoices'),
      api.get<Client[]>('/clients'),
      api.get<Project[]>('/projects'),
    ]);
    setInvoices(inv.data);
    setClients(c.data);
    setProjects(p.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: FormData) => {
    await api.post('/invoices', { ...data, status: 'DRAFT' });
    toast.success('Invoice created');
    setShowModal(false);
    load();
  };

  const updateStatus = async (id: string, status: InvoiceStatus) => {
    await api.patch(`/invoices/${id}/status`, { status });
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status } : inv)));
    toast.success('Status updated');
  };

  const filtered = invoices.filter(
    (inv) =>
      (statusFilter === 'ALL' || inv.status === statusFilter) &&
      (inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
        inv.client?.name.toLowerCase().includes(search.toLowerCase()))
  );

  const total = filtered.reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 justify-between flex-wrap">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9 w-56" placeholder="Search invoices…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as InvoiceStatus | 'ALL')}>
            <option value="ALL">All</option>
            {(['DRAFT', 'SENT', 'PAID', 'OVERDUE'] as const).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {filtered.length > 0 && (
            <span className="text-sm text-gray-500">
              <strong className="text-gray-900">${total.toLocaleString()}</strong> total
            </span>
          )}
        </div>
        <button onClick={() => { reset({ issueDate: format(new Date(), 'yyyy-MM-dd') }); setShowModal(true); }} className="btn-primary">
          <Plus size={16} /> New Invoice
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
                <th className="table-th">Invoice #</th>
                <th className="table-th">Client</th>
                <th className="table-th">Project</th>
                <th className="table-th">Issue Date</th>
                <th className="table-th">Due Date</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Status</th>
                <th className="table-th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="table-td font-medium">
                    <Link to={`/invoices/${inv.id}`} className="text-indigo-600 hover:underline flex items-center gap-1">
                      {inv.invoiceNumber} <ExternalLink size={12} />
                    </Link>
                  </td>
                  <td className="table-td">{inv.client?.name ?? '—'}</td>
                  <td className="table-td">{inv.project?.name ?? '—'}</td>
                  <td className="table-td">{format(new Date(inv.issueDate), 'MMM d, yyyy')}</td>
                  <td className="table-td">{inv.dueDate ? format(new Date(inv.dueDate), 'MMM d, yyyy') : '—'}</td>
                  <td className="table-td font-medium">${Number(inv.totalAmount).toLocaleString()}</td>
                  <td className="table-td">
                    <select
                      value={inv.status}
                      onChange={(e) => updateStatus(inv.id, e.target.value as InvoiceStatus)}
                      className="text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {(['DRAFT', 'SENT', 'PAID', 'OVERDUE'] as const).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="table-td">
                    <span className={statusColors[inv.status]}>{inv.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-400 py-12">No invoices found.</p>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">New Invoice</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Invoice #</label>
                  <input {...register('invoiceNumber')} className="input" placeholder="INV-001" />
                  {errors.invoiceNumber && <p className="text-red-500 text-xs mt-1">{errors.invoiceNumber.message}</p>}
                </div>
                <div>
                  <label className="label">Amount ($)</label>
                  <input {...register('totalAmount')} type="number" step="0.01" className="input" />
                  {errors.totalAmount && <p className="text-red-500 text-xs mt-1">{errors.totalAmount.message}</p>}
                </div>
              </div>
              <div>
                <label className="label">Client</label>
                <select {...register('clientId')} className="input">
                  <option value="">Select…</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.clientId && <p className="text-red-500 text-xs mt-1">{errors.clientId.message}</p>}
              </div>
              <div>
                <label className="label">Project (optional)</label>
                <select {...register('projectId')} className="input">
                  <option value="">None</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Issue Date</label>
                  <input {...register('issueDate')} type="date" className="input" />
                  {errors.issueDate && <p className="text-red-500 text-xs mt-1">{errors.issueDate.message}</p>}
                </div>
                <div>
                  <label className="label">Due Date</label>
                  <input {...register('dueDate')} type="date" className="input" />
                </div>
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea {...register('notes')} className="input" rows={2} />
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
