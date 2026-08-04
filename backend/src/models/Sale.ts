import { Schema, model, Document, Types } from 'mongoose';

export interface ISaleItem {
  product: Types.ObjectId;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  lineTotal: number;
}

export interface ISale extends Document {
  _id: Types.ObjectId;
  invoiceNumber: string;
  items: ISaleItem[];
  customerName?: string;
  paymentMethod: 'cash' | 'card' | 'mpesa' | 'bank_transfer' | 'other';
  subtotal: number;
  discount: number;
  total: number;
  totalCost: number;
  profit: number;
  notes?: string;
  soldBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const saleItemSchema = new Schema<ISaleItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
    unitPrice: { type: Number, required: true, min: 0 },
    unitCost: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const saleSchema = new Schema<ISale>(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    items: {
      type: [saleItemSchema],
      validate: {
        validator: (items: ISaleItem[]) => items.length > 0,
        message: 'A sale must include at least one item',
      },
    },
    customerName: { type: String, trim: true, default: 'Walk-in customer' },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'mpesa', 'bank_transfer', 'other'],
      default: 'cash',
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, required: true, min: 0 },
    profit: { type: Number, required: true },
    notes: { type: String, trim: true, maxlength: 500 },
    soldBy: { type: String, trim: true, default: 'Admin' },
  },
  { timestamps: true }
);

saleSchema.index({ createdAt: -1 });

export default model<ISale>('Sale', saleSchema);
