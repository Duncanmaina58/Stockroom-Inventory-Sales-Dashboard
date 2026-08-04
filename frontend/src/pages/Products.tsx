import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, PackagePlus } from 'lucide-react';
import { productsApi, ProductQuery } from '../api/client';
import type { Pagination as PaginationType, Product } from '../types';
import ProductFormModal, { ProductFormValues } from '../components/ProductFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import ShelfGauge from '../components/ShelfGauge';
import { formatCurrency } from '../utils/format';

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, pages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockStatus, setStockStatus] = useState<ProductQuery['stockStatus']>('');
  const [page, setPage] = useState(1);

  const [isFormOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setDeleting] = useState(false);

  const [restockTarget, setRestockTarget] = useState<Product | null>(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [isRestocking, setRestocking] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await productsApi.list({ page, limit: 10, search, category, stockStatus });
      setProducts(data.data);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, stockStatus]);

  useEffect(() => {
    productsApi.categories().then(({ data }) => setCategories(data.data)).catch(() => undefined);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, category, stockStatus]);

  const openAddForm = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleFormSubmit = async (values: ProductFormValues) => {
    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      costPrice: Number(values.costPrice),
      sellingPrice: Number(values.sellingPrice),
      stockQuantity: Number(values.stockQuantity),
      lowStockThreshold: Number(values.lowStockThreshold || 10),
      unit: values.unit.trim() || 'pcs',
    };

    try {
      if (editingProduct) {
        await productsApi.update(editingProduct._id, payload);
        toast.success('Product updated');
      } else {
        await productsApi.create(payload);
        toast.success('Product added');
      }
      setFormOpen(false);
      loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productsApi.remove(deleteTarget._id);
      toast.success(`${deleteTarget.name} removed`);
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete product');
    } finally {
      setDeleting(false);
    }
  };

  const handleRestock = async () => {
    if (!restockTarget || !restockAmount) return;
    const amount = Number(restockAmount);
    if (!amount) return;

    setRestocking(true);
    try {
      await productsApi.adjustStock(restockTarget._id, amount, 'Manual restock');
      toast.success(`Stock ${amount > 0 ? 'increased' : 'decreased'} for ${restockTarget.name}`);
      setRestockTarget(null);
      setRestockAmount('');
      loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not adjust stock');
    } finally {
      setRestocking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ledger-ink">Inventory</h1>
          <p className="mt-1 text-sm text-ledger-slate">Manage your product catalog and track stock levels.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openAddForm}>
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ledger-slate" />
          <input
            className="input pl-9"
            placeholder="Search by name, SKU, or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input sm:w-48" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="input sm:w-44"
          value={stockStatus}
          onChange={(e) => setStockStatus(e.target.value as ProductQuery['stockStatus'])}
        >
          <option value="">All stock levels</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ledger-line bg-ledger-bg/60 text-xs uppercase tracking-wide text-ledger-slate">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ledger-line">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ledger-slate">Loading products…</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ledger-slate">
                    No products match your filters. Try adjusting the search or add a new product.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-ledger-bg/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ledger-ink">{product.name}</p>
                      <p className="font-mono text-xs text-ledger-slate">{product.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-ledger-slate">{product.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-ledger-ink">{formatCurrency(product.sellingPrice)}</p>
                      <p className="font-mono text-xs text-ledger-slate">cost {formatCurrency(product.costPrice)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm text-ledger-ink">{product.stockQuantity} {product.unit}</p>
                      <ShelfGauge quantity={product.stockQuantity} threshold={product.lowStockThreshold} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="Restock"
                          className="rounded-md p-1.5 text-ledger-slate hover:bg-ledger-bg hover:text-brand-600"
                          onClick={() => setRestockTarget(product)}
                        >
                          <PackagePlus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          className="rounded-md p-1.5 text-ledger-slate hover:bg-ledger-bg hover:text-brand-600"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className="rounded-md p-1.5 text-ledger-slate hover:bg-red-50 hover:text-stock-out"
                          onClick={() => setDeleteTarget(product)}
                        >
                          <Trash2 className="h-4 w-4" />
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

      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        product={editingProduct}
        isSubmitting={isSubmitting}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete product"
        message={`Remove "${deleteTarget?.name}" from your active catalog? Past sales records are kept for reporting.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={isDeleting}
      />

      <ConfirmDialog
        isOpen={!!restockTarget}
        title={`Adjust stock — ${restockTarget?.name || ''}`}
        message="Enter a positive number to restock, or a negative number to correct a shortage."
        confirmLabel="Apply"
        onConfirm={handleRestock}
        onCancel={() => {
          setRestockTarget(null);
          setRestockAmount('');
        }}
        isDangerous={false}
        isLoading={isRestocking}
      >
        <div className="mt-3">
          <label className="label" htmlFor="restockAmount">Quantity change</label>
          <input
            id="restockAmount"
            type="number"
            className="input"
            placeholder="e.g. 20 or -5"
            value={restockAmount}
            onChange={(e) => setRestockAmount(e.target.value)}
            autoFocus
          />
          {restockTarget && (
            <p className="mt-1 text-xs text-ledger-slate">
              Current stock: {restockTarget.stockQuantity} {restockTarget.unit}
            </p>
          )}
        </div>
      </ConfirmDialog>
    </div>
  );
};

export default Products;
