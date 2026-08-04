import { FormEvent, useEffect, useState } from 'react';
import Modal from './Modal';
import type { Product } from '../types';

export interface ProductFormValues {
  name: string;
  sku: string;
  category: string;
  description: string;
  costPrice: string;
  sellingPrice: string;
  stockQuantity: string;
  lowStockThreshold: string;
  unit: string;
}

const emptyForm: ProductFormValues = {
  name: '',
  sku: '',
  category: '',
  description: '',
  costPrice: '',
  sellingPrice: '',
  stockQuantity: '',
  lowStockThreshold: '10',
  unit: 'pcs',
};

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  product?: Product | null;
  isSubmitting: boolean;
}

const ProductFormModal = ({ isOpen, onClose, onSubmit, product, isSubmitting }: ProductFormModalProps) => {
  const [values, setValues] = useState<ProductFormValues>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setValues({
        name: product.name,
        sku: product.sku,
        category: product.category,
        description: product.description || '',
        costPrice: String(product.costPrice),
        sellingPrice: String(product.sellingPrice),
        stockQuantity: String(product.stockQuantity),
        lowStockThreshold: String(product.lowStockThreshold),
        unit: product.unit,
      });
    } else {
      setValues(emptyForm);
    }
    setError(null);
  }, [product, isOpen]);

  const handleChange = (field: keyof ProductFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!values.name.trim() || !values.sku.trim() || !values.category.trim()) {
      setError('Name, SKU, and category are required.');
      return;
    }
    if (Number(values.costPrice) < 0 || Number(values.sellingPrice) < 0) {
      setError('Prices cannot be negative.');
      return;
    }

    await onSubmit(values);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product ? 'Edit product' : 'Add product'} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-stock-out">{error}</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">Product name</label>
            <input id="name" className="input" value={values.name} onChange={handleChange('name')} placeholder="e.g. Wireless Mouse" required />
          </div>

          <div>
            <label className="label" htmlFor="sku">SKU</label>
            <input id="sku" className="input" value={values.sku} onChange={handleChange('sku')} placeholder="e.g. ELEC-001" required />
          </div>

          <div>
            <label className="label" htmlFor="category">Category</label>
            <input id="category" className="input" value={values.category} onChange={handleChange('category')} placeholder="e.g. Electronics" required />
          </div>

          <div>
            <label className="label" htmlFor="costPrice">Cost price (KES)</label>
            <input id="costPrice" type="number" min="0" step="0.01" className="input" value={values.costPrice} onChange={handleChange('costPrice')} required />
          </div>

          <div>
            <label className="label" htmlFor="sellingPrice">Selling price (KES)</label>
            <input id="sellingPrice" type="number" min="0" step="0.01" className="input" value={values.sellingPrice} onChange={handleChange('sellingPrice')} required />
          </div>

          <div>
            <label className="label" htmlFor="stockQuantity">Stock quantity</label>
            <input id="stockQuantity" type="number" min="0" className="input" value={values.stockQuantity} onChange={handleChange('stockQuantity')} required />
          </div>

          <div>
            <label className="label" htmlFor="lowStockThreshold">Low stock threshold</label>
            <input id="lowStockThreshold" type="number" min="0" className="input" value={values.lowStockThreshold} onChange={handleChange('lowStockThreshold')} />
          </div>

          <div>
            <label className="label" htmlFor="unit">Unit</label>
            <input id="unit" className="input" value={values.unit} onChange={handleChange('unit')} placeholder="pcs, kg, box..." />
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Description (optional)</label>
            <textarea id="description" className="input" rows={3} value={values.description} onChange={handleChange('description')} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductFormModal;
