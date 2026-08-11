import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { customerService } from '../../services/customer.service';
import type { Customer } from '../../types/customer.types';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { StatusBadge } from '../../components/common/StatusBadge';

export function Customers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await customerService.getAll({ page, limit: 20, search });
      setCustomers(response.data);
      setTotal(response.total);
    } catch (err) {
      console.error(err);
      setError('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const deleteCustomer = async (id: string) => {
    if (!window.confirm('Delete this customer?')) return;
    try {
      setLoading(true);
      await customerService.delete(id);
      await fetchCustomers();
    } catch {
      alert('Failed to delete customer');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => { fetchCustomers(); }, 0);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  if (loading && page === 1) return <div className="flex justify-center h-64 items-center"><Loader size="lg" /></div>;
  if (error) return <ErrorState message={error} onRetry={fetchCustomers} />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Customers</h1>
          <p className="text-xs text-neutral-400 mt-0.5">Manage and track your client accounts</p>
        </div>
        <Button onClick={() => navigate('/customers/new')}><Plus className="h-4 w-4 mr-1.5" />Add Customer</Button>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200/60 shadow-sm">
        <div className="p-4 border-b border-neutral-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <Input placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 mb-0" />
          </div>
        </div>

        {customers.length === 0 ? <EmptyState message="No customers found" /> : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-100">
              <thead className="bg-neutral-50/65">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Business</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-left text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-neutral-800">{c.customerName}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{c.businessName}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{c.mobile}</td>
                    <td className="px-6 py-4 text-sm text-neutral-500 font-medium">{c.customerType}</td>
                    <td className="px-6 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-6 py-4 text-xs font-semibold flex items-center space-x-3">
                      <button onClick={() => navigate(`/customers/${c.id}`)} className="text-neutral-500 hover:text-neutral-900 transition-colors">View</button>
                      <button onClick={() => navigate(`/customers/${c.id}/edit`)} className="text-neutral-500 hover:text-neutral-900 transition-colors">Edit</button>
                      <button onClick={() => deleteCustomer(c.id)} className="text-red-500 hover:text-red-700 transition-colors">Delete</button>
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