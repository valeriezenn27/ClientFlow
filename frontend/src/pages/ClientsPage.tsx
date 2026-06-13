import { useEffect, useState } from 'react';
import { Plus, Search, Building2, Mail, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import { Client } from '../types';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2),
  contactPerson: z.string().min(2),
  email: z.string().email(),
  company: z.string().min(2),
});
type FormData = z.infer<typeof schema>;

const statusColors: Record<string, string> = {
  ACTIVE: 'badge bg-green-100 text-green-700',
  INACTIVE: 'badge bg-gray-100 text-gray-600',
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  const load = async () => {
    const res = await api.get<Client[]>('/clients');
    setClients(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditClient(null); reset({}); setShowModal(true); };
  const openEdit = (c: Client) => {
    setEditClient(c);
    reset({ name: c.name, contactPerson: c.contactPerson, email: c.email, company: c.company });
    setShowModal(true);
  };

  const onSubmit = async (data: FormData) => {
    if (editClient) {
      await api.put(`/clients/${editClient.id}`, data);
      toast.success('Client updated');
    } else {
      await api.post('/clients', data);
      toast.success('Client created');
    }
    setShowModal(false);
    load();
  };

  const deleteClient = async (id: string) => {
    if (!confirm('Delete this client?')) return;
    await api.delete(`/clients/${id}`);
    toast.success('Client deleted');
    load();
  };

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 w-64"
            placeholder="Search clients…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> New Client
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
                <th className="table-th">Name</th>
                <th className="table-th">Company</th>
                <th className="table-th">Contact</th>
                <th className="table-th">Email</th>
                <th className="table-th">Status</th>
                <th className="table-th">Projects</th>
                <th className="table-th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-td font-medium text-gray-900">{c.name}</td>
                  <td className="table-td">
                    <span className="flex items-center gap-1.5">
                      <Building2 size={14} className="text-gray-400" /> {c.company}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="flex items-center gap-1.5">
                      <User size={14} className="text-gray-400" /> {c.contactPerson}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} className="text-gray-400" /> {c.email}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className={statusColors[c.status]}>{c.status}</span>
                  </td>
                  <td className="table-td">{c._count?.projects ?? 0}</td>
                  <td className="table-td">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="btn-ghost text-xs px-2 py-1">Edit</button>
                      <button onClick={() => deleteClient(c.id)} className="btn text-xs px-2 py-1 text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 py-12">No clients found.</p>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">{editClient ? 'Edit Client' : 'New Client'}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {(['name', 'contactPerson', 'email', 'company'] as const).map((f) => (
                <div key={f}>
                  <label className="label capitalize">{f.replace(/([A-Z])/g, ' $1')}</label>
                  <input {...register(f)} className="input" />
                  {errors[f] && <p className="text-red-500 text-xs mt-1">{errors[f]?.message}</p>}
                </div>
              ))}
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
