/* eslint-disable no-console */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import Product from '../models/Product';
import Sale from '../models/Sale';

const sampleProducts = [
  { name: 'Wireless Mouse', sku: 'ELEC-001', category: 'Electronics', costPrice: 800, sellingPrice: 1500, stockQuantity: 45, lowStockThreshold: 10 },
  { name: 'Mechanical Keyboard', sku: 'ELEC-002', category: 'Electronics', costPrice: 2500, sellingPrice: 4200, stockQuantity: 22, lowStockThreshold: 8 },
  { name: 'USB-C Cable 1m', sku: 'ELEC-003', category: 'Electronics', costPrice: 150, sellingPrice: 400, stockQuantity: 6, lowStockThreshold: 15 },
  { name: '20000mAh Power Bank', sku: 'ELEC-004', category: 'Electronics', costPrice: 1800, sellingPrice: 3200, stockQuantity: 3, lowStockThreshold: 10 },
  { name: 'A4 Printer Paper (Ream)', sku: 'OFF-001', category: 'Office Supplies', costPrice: 450, sellingPrice: 650, stockQuantity: 120, lowStockThreshold: 20 },
  { name: 'Ballpoint Pens (Box of 50)', sku: 'OFF-002', category: 'Office Supplies', costPrice: 350, sellingPrice: 600, stockQuantity: 60, lowStockThreshold: 15 },
  { name: 'Stapler Heavy Duty', sku: 'OFF-003', category: 'Office Supplies', costPrice: 500, sellingPrice: 900, stockQuantity: 0, lowStockThreshold: 5 },
  { name: 'Office Chair Ergonomic', sku: 'FUR-001', category: 'Furniture', costPrice: 6500, sellingPrice: 11000, stockQuantity: 14, lowStockThreshold: 5 },
  { name: 'Standing Desk', sku: 'FUR-002', category: 'Furniture', costPrice: 15000, sellingPrice: 24500, stockQuantity: 5, lowStockThreshold: 3 },
  { name: 'Filing Cabinet 3-Drawer', sku: 'FUR-003', category: 'Furniture', costPrice: 4200, sellingPrice: 7500, stockQuantity: 9, lowStockThreshold: 4 },
  { name: 'Bottled Water 500ml', sku: 'BEV-001', category: 'Beverages', costPrice: 30, sellingPrice: 60, stockQuantity: 300, lowStockThreshold: 50 },
  { name: 'Instant Coffee 200g', sku: 'BEV-002', category: 'Beverages', costPrice: 380, sellingPrice: 650, stockQuantity: 28, lowStockThreshold: 10 },
];

const paymentMethods = ['cash', 'card', 'mpesa', 'bank_transfer'] as const;
const customers = ['Walk-in customer', 'Amina Hassan', 'John Kamau', 'Grace Wanjiru', 'David Otieno', 'Fatuma Ali'];

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(arr: readonly T[]): T => arr[randomInt(0, arr.length - 1)];

const seed = async (): Promise<void> => {
  await connectDB();

  console.log('Clearing existing data...');
  await Product.deleteMany({});
  await Sale.deleteMany({});

  console.log('Inserting sample products...');
  const products = await Product.insertMany(sampleProducts);

  console.log('Generating 45 days of sample sales history...');
  const days = 45;
  let invoiceCounter = 1;
  const salesToInsert = [];

  for (let dayOffset = days; dayOffset >= 0; dayOffset--) {
    const salesPerDay = randomInt(0, 6);

    for (let i = 0; i < salesPerDay; i++) {
      const itemCount = randomInt(1, 3);
      const chosenProducts = [...products].sort(() => 0.5 - Math.random()).slice(0, itemCount);

      const items = chosenProducts.map((p) => {
        const quantity = randomInt(1, 5);
        return {
          product: p._id,
          productName: p.name,
          sku: p.sku,
          quantity,
          unitPrice: p.sellingPrice,
          unitCost: p.costPrice,
          lineTotal: p.sellingPrice * quantity,
        };
      });

      const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
      const totalCost = items.reduce((sum, it) => sum + it.unitCost * it.quantity, 0);
      const discount = Math.random() < 0.15 ? Math.round(subtotal * 0.05) : 0;
      const total = subtotal - discount;
      const profit = total - totalCost;

      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - dayOffset);
      createdAt.setHours(randomInt(8, 19), randomInt(0, 59), 0, 0);

      salesToInsert.push({
        invoiceNumber: `INV-${createdAt.getFullYear()}-${String(invoiceCounter++).padStart(5, '0')}`,
        items,
        customerName: pick(customers),
        paymentMethod: pick(paymentMethods),
        subtotal,
        discount,
        total,
        totalCost,
        profit,
        soldBy: 'Admin',
        createdAt,
        updatedAt: createdAt,
      });
    }
  }

  await Sale.insertMany(salesToInsert);

  console.log(`Seed complete: ${products.length} products, ${salesToInsert.length} sales inserted.`);
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
