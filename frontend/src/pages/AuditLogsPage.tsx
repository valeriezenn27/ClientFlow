import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { format } from 'date-fns';
import api from '../services/api';
import { AuditLog } from '../types';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<AuditLog[]>('/audit-logs').then((r) => {
      setLogs(r.data);
      setLoading(false);
    });
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.entity.toLowerCase().includes(search.toLowerCase()) ||
      l.user?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 w-72"
            placeholder="Filter by action, entity, or user…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-gray-500">{filtered.length} entries</span>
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
                <th className="table-th">Timestamp</th>
                <th className="table-th">User</th>
                <th className="table-th">Action</th>
                <th className="table-th">Entity</th>
                <th className="table-th">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="table-td text-gray-500 text-sm">
                    {format(new Date(l.createdAt), 'MMM d, yyyy HH:mm')}
                  </td>
                  <td className="table-td">{l.user?.name ?? '—'}</td>
                  <td className="table-td">
                    <span className={`badge ${
                      l.action.startsWith('CREATE') ? 'bg-green-100 text-green-700' :
                      l.action.startsWith('UPDATE') ? 'bg-blue-100 text-blue-700' :
                      l.action.startsWith('DELETE') ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {l.action}
                    </span>
                  </td>
                  <td className="table-td text-gray-700">{l.entity}</td>
                  <td className="table-td text-gray-400 font-mono text-xs">{l.entityId}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 py-12">No audit logs found.</p>
          )}
        </div>
      )}
    </div>
  );
}
