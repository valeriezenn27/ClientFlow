import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { format } from 'date-fns';
import api from '../services/api';
import { Invoice, InvoiceStatus } from '../types';
import toast from 'react-hot-toast';

const statusColors: Record<InvoiceStatus, string> = {
  DRAFT: 'badge bg-gray-100 text-gray-600',
  SENT: 'badge bg-blue-100 text-blue-700',
  PAID: 'badge bg-green-100 text-green-700',
  OVERDUE: 'badge bg-red-100 text-red-700',
};

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Invoice>(`/invoices/${id}`).then((r) => {
      setInvoice(r.data);
      setLoading(false);
    });
  }, [id]);

  const updateStatus = async (status: InvoiceStatus) => {
    await api.patch(`/invoices/${id}/status`, { status });
    setInvoice((prev) => prev ? { ...prev, status } : prev);
    toast.success('Status updated');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!invoice) return <p className="text-gray-500">Invoice not found.</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/invoices" className="btn-ghost p-2"><ArrowLeft size={18} /></Link>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">{invoice.invoiceNumber}</h2>
              <span className={statusColors[invoice.status]}>{invoice.status}</span>
            </div>
            <p className="text-sm text-gray-500">{invoice.client?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={invoice.status}
            onChange={(e) => updateStatus(e.target.value as InvoiceStatus)}
            className="input w-32 text-sm"
          >
            {(['DRAFT', 'SENT', 'PAID', 'OVERDUE'] as const).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button onClick={() => window.print()} className="btn-secondary gap-1.5">
            <Printer size={15} /> Print
          </button>
        </div>
      </div>

      <div className="card p-8 print:shadow-none" id="invoice-print">
        <div className="flex justify-between mb-8">
          <div>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mb-2">
              <span className="text-white font-bold text-sm">CF</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">INVOICE</h1>
            <p className="text-gray-500 text-sm mt-1">{invoice.invoiceNumber}</p>
          </div>
          <div className="text-right text-sm text-gray-600">
            <p><strong>Issue Date:</strong> {format(new Date(invoice.issueDate), 'MMMM d, yyyy')}</p>
            {invoice.dueDate && (
              <p><strong>Due Date:</strong> {format(new Date(invoice.dueDate), 'MMMM d, yyyy')}</p>
            )}
            <p className="mt-2"><strong>Status:</strong> <span className={statusColors[invoice.status]}>{invoice.status}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Billed To</h3>
            <p className="font-medium text-gray-900">{invoice.client?.name}</p>
            <p className="text-gray-600 text-sm">{invoice.client?.company}</p>
            <p className="text-gray-600 text-sm">{invoice.client?.email}</p>
          </div>
          {invoice.project && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Project</h3>
              <p className="font-medium text-gray-900">{invoice.project.name}</p>
            </div>
          )}
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden mb-8">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Description</th>
                <th className="table-th text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-200">
                <td className="table-td">
                  {invoice.project ? `Services for ${invoice.project.name}` : 'Professional Services'}
                  {invoice.notes && <p className="text-xs text-gray-400 mt-1">{invoice.notes}</p>}
                </td>
                <td className="table-td text-right font-medium">${Number(invoice.totalAmount).toLocaleString()}</td>
              </tr>
            </tbody>
            <tfoot className="bg-gray-50 border-t border-gray-200">
              <tr>
                <td className="table-td font-semibold">Total</td>
                <td className="table-td text-right font-bold text-lg">${Number(invoice.totalAmount).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {invoice.notes && (
          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notes</h3>
            <p className="text-sm text-gray-600">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
