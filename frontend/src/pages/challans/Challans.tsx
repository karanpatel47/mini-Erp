import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Download } from 'lucide-react';
import { challanService } from '../../services/challan.service';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { Challan } from '../../types/challan.types';

export function Challans() {
  const navigate = useNavigate();
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'DRAFT' | 'CONFIRMED' | 'CANCELLED' | ''>('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'UNPAID' | 'PAID' | ''>('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const cRes = await challanService.getAll({ page, limit: 20, search, status: statusFilter, paymentStatus: paymentStatusFilter || undefined });
      setChallans(cRes.data);
      setTotal(cRes.total);
    } catch (err: any) {
      console.error('Error fetching challans:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load challans';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, search, statusFilter, paymentStatusFilter]);

  if (loading && page === 1) return <div className="flex justify-center h-64 items-center"><Loader size="lg" /></div>;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const handleConfirm = async (id: string) => {
    if (!confirm('Confirm this challan? This will deduct stock from inventory.')) return;
    try {
      await challanService.confirm(id);
      fetchData();
    } catch (err: any) {
      console.error('Error confirming challan:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to confirm challan';
      alert(errorMessage);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this challan? This action cannot be undone.')) return;
    try {
      await challanService.cancel(id);
      fetchData();
    } catch (err: any) {
      console.error('Error cancelling challan:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to cancel challan';
      alert(errorMessage);
    }
  };

  // const handleMarkAsPaid = async (id: string) => {
  //   if (!confirm('Mark this challan as paid?')) return;
  //   try {
  //     await challanService.markAsPaid(id);
  //     fetchData();
  //   } catch (err: any) {
  //     console.error('Error marking challan as paid:', err);
  //     const errorMessage = err.response?.data?.message || err.message || 'Failed to mark challan as paid';
  //     alert(errorMessage);
  //   }
  // };

  const handleDownloadInvoice = async (id: string) => {
    try {
      await challanService.downloadInvoicePDF(id);
    } catch (err: any) {
      console.error('Error downloading invoice:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to download invoice PDF';
      alert(errorMessage);
    }
  };

  // const handleDownloadChallan = async (id: string) => {
  //   try {
  //     await challanService.downloadChallanPDF(id);
  //   } catch (err: any) {
  //     console.error('Error downloading challan:', err);
  //     const errorMessage = err.response?.data?.message || err.message || 'Failed to download challan PDF';
  //     alert(errorMessage);
  //   }
  // };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Sales Challans</h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-medium">Manage and generate delivery challans and invoices</p>
        </div>
        <Button onClick={() => navigate('/challans/new')}><Plus className="h-4 w-4 mr-1.5" />New Challan</Button>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200/60 shadow-sm">
        <div className="p-4 border-b border-neutral-100">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <Input placeholder="Search challans..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 mb-0" />
              </div>
            </div>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} 
              className="px-3.5 py-2.5 bg-white border border-neutral-200 hover:border-neutral-300 rounded-xl text-sm font-medium text-neutral-700 transition focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary"
            >
              <option value="">All Status</option>
              <option value="DRAFT">Draft</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <select 
              value={paymentStatusFilter} 
              onChange={(e) => setPaymentStatusFilter(e.target.value as typeof paymentStatusFilter)} 
              className="px-3.5 py-2.5 bg-white border border-neutral-200 hover:border-neutral-300 rounded-xl text-sm font-medium text-neutral-700 transition focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary"
            >
              <option value="">All Payment Status</option>
              <option value="UNPAID">Unpaid</option>
              <option value="PAID">Paid</option>
            </select>
          </div>
        </div>

        {challans.length === 0 ? <EmptyState message="No challans found" /> : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-100">
              <thead className="bg-neutral-50/65">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Challan #</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Payment</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-100">
                {challans.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-neutral-800">{c.challanNumber}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{c.customer?.customerName || c.customerId}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{c.totalQuantity}</td>
                    <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-6 py-4"><StatusBadge status={c.paymentStatus || "UNPAID"} /></td>
                    <td className="px-6 py-4 text-sm text-neutral-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-xs font-semibold flex items-center space-x-3 mt-1.5">
                      <button onClick={() => navigate(`/challans/${c.id}`)} className="text-neutral-500 hover:text-neutral-900 transition-colors">View</button>
                      {c.status === 'CONFIRMED' && (
                        <button onClick={() => handleDownloadInvoice(c.id)} className="text-neutral-600 hover:text-neutral-900 transition-colors flex items-center gap-1">
                          <Download className="h-3 w-3" /> Invoice
                        </button>
                      )}
                      {c.status === 'DRAFT' && (
                        <>
                          <button onClick={() => handleConfirm(c.id)} className="text-emerald-600 hover:text-emerald-700 transition-colors">Confirm</button>
                          <button onClick={() => handleCancel(c.id)} className="text-red-500 hover:text-red-600 transition-colors">Cancel</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > 20 && (
          <div className="px-6 py-4 border-t border-neutral-100 flex justify-between items-center">
            <span className="text-xs font-medium text-neutral-500">Page {page}</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
              <Button variant="secondary" size="sm" onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total}>Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}