import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import Modal from './Modal';
import { productsApi, salesApi, CreateSaleItemInput } from '../api/client';
import type { PaymentMethod, Product } from '../types';
import { formatCurrency } from '../utils/format';

interface CartLine {
  product: Product;
  quantity: number;
}

interface NewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleCreated: () => void;
}

const paymentOptions: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'mpesa', label: 'M-Pesa' },
  { value: 'card', label: 'Card' },
  { value: 'bank_transfer', label: 'Bank transfer' },
  { value: 'other', label: 'Other' },
];

const NewSaleModal = ({ isOpen, onClose, onSaleCreated }: NewSaleModalProps) => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [discount, setDiscount] = useState('0');
  const [isSubmitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      setResults([]);
      setCart([]);
      setCustomerName('');
      setPaymentMethod('cash');
      setDiscount('0');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handle = setTimeout(() => {
      productsApi
        .list({ page: 1, limit: 8, search, stockStatus: '' })
        .then(({ data }) => setResults(data.data.filter((p) => p.stockQuantity > 0)))
        .catch(() => undefined);
    }, 250);
    return () => clearTimeout(handle);
  }, [search, isOpen]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.product._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          toast.error(`Only ${product.stockQuantity} ${product.unit} of ${product.name} available`);
          return prev;
        }
        return prev.map((line) =>
          line.product._id === product._id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.product._id !== productId) return line;
          const nextQty = line.quantity + delta;
          if (nextQty > line.product.stockQuantity) {
            toast.error(`Only ${line.product.stockQuantity} ${line.product.unit} available`);
            return line;
          }
          return { ...line, quantity: nextQty };
        })
        .filter((line) => line.quantity > 0)
    );
  };

  const removeLine = (productId: string) => {
    setCart((prev) => prev.filter((line) => line.product._id !== productId));
  };

  const subtotal = cart.reduce((sum, line) => sum + line.product.sellingPrice * line.quantity, 0);
  const discountValue = Number(discount) || 0;
  const total = Math.max(subtotal - discountValue, 0);

  const handleSubmit = async () => {
    if (cart.length === 0) {
      toast.error('Add at least one product to the cart');
      return;
    }

    const items: CreateSaleItemInput[] = cart.map((line) => ({
      productId: line.product._id,
      quantity: line.quantity,
    }));

    setSubmitting(true);
    try {
      const { data } = await salesApi.create({
        items,
        customerName: customerName.trim() || 'Walk-in customer',
        paymentMethod,
        discount: discountValue,
      });
      toast.success(`Sale recorded — ${data.data.invoiceNumber}`);
      onSaleCreated();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not record sale');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record a sale" maxWidth="max-w-3xl">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="productSearch">Find a product</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ledger-slate" />
            <input
              id="productSearch"
              className="input pl-9"
              placeholder="Search by name or SKU…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
            {results.length === 0 ? (
              <p className="py-6 text-center text-sm text-ledger-slate">
                {search ? 'No in-stock products match your search.' : 'Start typing to find products.'}
              </p>
            ) : (
              results.map((product) => (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => addToCart(product)}
                  className="flex w-full items-center justify-between rounded-md border border-transparent px-3 py-2 text-left text-sm hover:border-ledger-line hover:bg-ledger-bg"
                >
                  <span>
                    <span className="font-medium text-ledger-ink">{product.name}</span>
                    <span className="ml-2 font-mono text-xs text-ledger-slate">{product.sku}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-xs text-ledger-slate">{product.stockQuantity} left</span>
                    <span className="font-mono text-sm text-ledger-ink">{formatCurrency(product.sellingPrice)}</span>
                    <Plus className="h-4 w-4 text-brand-600" />
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ledger-ink">
            <ShoppingCart className="h-4 w-4" /> Cart ({cart.length})
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto rounded-md border border-ledger-line p-2" style={{ maxHeight: 200 }}>
            {cart.length === 0 ? (
              <p className="py-6 text-center text-sm text-ledger-slate">No items added yet.</p>
            ) : (
              cart.map((line) => (
                <div key={line.product._id} className="flex items-center justify-between rounded-md bg-ledger-bg/60 px-2 py-1.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ledger-ink">{line.product.name}</p>
                    <p className="font-mono text-xs text-ledger-slate">{formatCurrency(line.product.sellingPrice)} each</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="rounded p-1 hover:bg-white" onClick={() => updateQuantity(line.product._id, -1)}>
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center font-mono">{line.quantity}</span>
                    <button type="button" className="rounded p-1 hover:bg-white" onClick={() => updateQuantity(line.product._id, 1)}>
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className="rounded p-1 text-stock-out hover:bg-red-50" onClick={() => removeLine(line.product._id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="customerName">Customer (optional)</label>
              <input id="customerName" className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in customer" />
            </div>
            <div>
              <label className="label" htmlFor="paymentMethod">Payment method</label>
              <select id="paymentMethod" className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                {paymentOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label" htmlFor="discount">Discount (KES)</label>
              <input id="discount" type="number" min="0" className="input" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 space-y-1 border-t border-ledger-line pt-3 text-sm">
            <div className="flex justify-between text-ledger-slate">
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ledger-slate">
              <span>Discount</span>
              <span className="font-mono">- {formatCurrency(discountValue)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-ledger-ink">
              <span>Total</span>
              <span className="font-mono">{formatCurrency(total)}</span>
            </div>
          </div>

          <button type="button" className="btn-primary mt-4 w-full" onClick={handleSubmit} disabled={isSubmitting || cart.length === 0}>
            {isSubmitting ? 'Recording sale…' : 'Complete sale'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default NewSaleModal;
