import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Eye, Ban } from 'lucide-react';
import { salesApi } from '../api/client';
import type { Pagination as PaginationType, Sale } from '../types';
import NewSaleModal from '../components/NewSaleModal';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import { formatCurrency, formatDateTime } from '../utils/format';

const paymentLabels: Record<string, string> = {
  cash: 'Cash',
  card: 'Card',
  mpesa: 'M-Pesa',
  bank_transfer: 'Bank transfer',
  other: 'Other',
};

const Sales = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, pages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [isNewSaleOpen, setNewSaleOpen] = useState(false);
  const [viewingSale, setViewingSale] = useState<Sale | null>(null);
  const [voidTarget, setVoidTarget] = useState<Sale | null>(null);
  const [isVoiding, setVoiding] = useState(false);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await salesApi.list({ page, limit: 10, search });
      setSales(data.data);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load sales');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleVoid = async () => {
    if (!voidTarget) return;
    setVoiding(true);
    try {
      await salesApi.void(voidTarget._id);
      toast.success(`${voidTarget.invoiceNumber} voided — stock restored`);
      setVoidTarget(null);
      loadSales();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not void sale');
    } finally {
      setVoiding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ledger-ink">Sales</h1>
          <p className="mt-1 text-sm text-ledger-slate">Record new sales and review your transaction history.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setNewSaleOpen(true)}>
          <Plus className="h-4 w-4" /> Record sale
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ledger-slate" />
          <input
            className="input pl-9"
            placeholder="Search by invoice number, customer, or product…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ledger-line bg-ledger-bg/60 text-xs uppercase tracking-wide text-ledger-slate">
              <tr>
                <th className="px-4 py-3 font-medium">Invoice</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ledger-line">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ledger-slate">Loading sales…</td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ledger-slate">
                    No sales recorded yet. Click "Record sale" to get started.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale._id} className="hover:bg-ledger-bg/40">
                    <td className="px-4 py-3 font-mono text-xs text-ledger-ink">{sale.invoiceNumber}</td>
                    <td className="px-4 py-3 text-ledger-slate">{sale.customerName}</td>
                    <td className="px-4 py-3 text-ledger-slate">
                      {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3 text-ledger-slate">{paymentLabels[sale.paymentMethod] || sale.paymentMethod}</td>
                    <td className="px-4 py-3 font-mono text-ledger-ink">{formatCurrency(sale.total)}</td>
                    <td className="px-4 py-3 text-ledger-slate">{formatDateTime(sale.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="View receipt"
                          className="rounded-md p-1.5 text-ledger-slate hover:bg-ledger-bg hover:text-brand-600"
                          onClick={() => setViewingSale(sale)}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Void sale"
                          className="rounded-md p-1.5 text-ledger-slate hover:bg-red-50 hover:text-stock-out"
                          onClick={() => setVoidTarget(sale)}
                        >
                          <Ban className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <NewSaleModal isOpen={isNewSaleOpen} onClose={() => setNewSaleOpen(false)} onSaleCreated={loadSales} />

      <Modal isOpen={!!viewingSale} onClose={() => setViewingSale(null)} title={viewingSale?.invoiceNumber || 'Receipt'} maxWidth="max-w-md">
        {viewingSale && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-ledger-slate">
              <span>Customer</span>
              <span className="text-ledger-ink">{viewingSale.customerName}</span>
            </div>
            <div className="flex justify-between text-ledger-slate">
              <span>Date</span>
              <span className="text-ledger-ink">{formatDateTime(viewingSale.createdAt)}</span>
            </div>
            <div className="flex justify-between text-ledger-slate">
              <span>Payment</span>
              <span className="text-ledger-ink">{paymentLabels[viewingSale.paymentMethod]}</span>
            </div>

            <div className="border-t border-ledger-line pt-3">
              {viewingSale.items.map((item) => (
                <div key={item.sku} className="flex justify-between py-1">
                  <span className="text-ledger-ink">{item.productName} × {item.quantity}</span>
                  <span className="font-mono text-ledger-slate">{formatCurrency(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 border-t border-ledger-line pt-3">
              <div className="flex justify-between text-ledger-slate">
                <span>Subtotal</span>
                <span className="font-mono">{formatCurrency(viewingSale.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ledger-slate">
                <span>Discount</span>
                <span className="font-mono">- {formatCurrency(viewingSale.discount)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-ledger-ink">
                <span>Total</span>
                <span className="font-mono">{formatCurrency(viewingSale.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!voidTarget}
        title="Void sale"
        message={`Void ${voidTarget?.invoiceNumber}? This restores the sold quantities back to inventory and cannot be undone.`}
        confirmLabel="Void sale"
        onConfirm={handleVoid}
        onCancel={() => setVoidTarget(null)}
        isLoading={isVoiding}
      />
    </div>
  );
};

export default Sales;
