import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { TopProduct } from '../types';
import { formatCurrency } from '../utils/format';

interface TopProductsChartProps {
  data: TopProduct[];
}

const TopProductsChart = ({ data }: TopProductsChartProps) => {
  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-ledger-slate">
        No sales recorded yet.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <CartesianGrid stroke="#E4E7EE" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
            tick={{ fontSize: 11, fill: '#5B6478' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="productName"
            width={110}
            tick={{ fontSize: 11, fill: '#1B2340' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value), 'Revenue']}
            contentStyle={{ borderRadius: 8, borderColor: '#E4E7EE', fontSize: 12 }}
          />
          <Bar dataKey="revenue" fill="#2F3E7A" radius={[0, 4, 4, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopProductsChart;
