import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Package, AlertTriangle, Receipt, Wallet, TrendingUp } from 'lucide-react';
import { dashboardApi } from '../api/client';
import type { CategoryDistribution, DashboardSummary, Product, SalesTrendPoint, TopProduct } from '../types';
import StatCard from '../components/StatCard';
import RevenueTrendChart from '../components/RevenueTrendChart';
import CategoryDistributionChart from '../components/CategoryDistributionChart';
import TopProductsChart from '../components/TopProductsChart';
import ShelfGauge from '../components/ShelfGauge';
import { formatCurrency, formatNumber } from '../utils/format';

const Dashboard = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trend, setTrend] = useState<SalesTrendPoint[]>([]);
  const [distribution, setDistribution] = useState<CategoryDistribution[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [summaryRes, trendRes, distributionRes, topRes, lowStockRes] = await Promise.all([
          dashboardApi.summary(),
          dashboardApi.salesTrend(14),
          dashboardApi.productDistribution(),
          dashboardApi.topProducts(5),
          dashboardApi.lowStock(),
        ]);
        setSummary(summaryRes.data.data);
        setTrend(trendRes.data.data);
        setDistribution(distributionRes.data.data);
        setTopProducts(topRes.data.data);
        setLowStock(lowStockRes.data.data);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading || !summary) {
    return <div className="py-16 text-center text-sm text-ledger-slate">Loading dashboard…</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ledger-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-ledger-slate">A snapshot of inventory health and sales performance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total products" value={formatNumber(summary.totalProducts)} icon={Package} sublabel={`${formatNumber(summary.totalStockUnits)} units in stock`} />
        <StatCard
          label="Low stock items"
          value={formatNumber(summary.lowStockCount)}
          icon={AlertTriangle}
          tone={summary.lowStockCount > 0 ? 'warning' : 'default'}
          sublabel={`${formatNumber(summary.outOfStockCount)} out of stock`}
        />
        <StatCard label="Total sales" value={formatNumber(summary.totalSalesCount)} icon={Receipt} sublabel={`${formatCurrency(summary.revenueToday)} today`} />
        <StatCard label="Total revenue" value={formatCurrency(summary.totalRevenue)} icon={Wallet} tone="positive" sublabel={`${formatCurrency(summary.totalProfit)} profit`} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ledger-ink">
              <TrendingUp className="h-4 w-4 text-brand-600" /> Revenue trend — last 14 days
            </h2>
            <span className="text-xs text-ledger-slate">{formatCurrency(summary.revenueThisWeek)} this week</span>
          </div>
          <RevenueTrendChart data={trend} />
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-display text-base font-semibold text-ledger-ink">Products by category</h2>
          <CategoryDistributionChart data={distribution} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-3 font-display text-base font-semibold text-ledger-ink">Top-selling products</h2>
          <TopProductsChart data={topProducts} />
        </div>

        <div className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-base font-semibold text-ledger-ink">
            <AlertTriangle className="h-4 w-4 text-stock-low" /> Stock alerts
          </h2>
          {lowStock.length === 0 ? (
            <p className="py-8 text-center text-sm text-ledger-slate">All products are comfortably stocked.</p>
          ) : (
            <ul className="max-h-72 space-y-3 overflow-y-auto">
              {lowStock.map((product) => (
                <li key={product._id} className="flex items-center justify-between gap-3 border-b border-ledger-line pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ledger-ink">{product.name}</p>
                    <p className="font-mono text-xs text-ledger-slate">{product.stockQuantity} {product.unit} left</p>
                  </div>
                  <ShelfGauge quantity={product.stockQuantity} threshold={product.lowStockThreshold} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
