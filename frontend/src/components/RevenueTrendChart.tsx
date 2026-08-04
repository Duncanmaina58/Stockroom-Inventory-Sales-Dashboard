import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { SalesTrendPoint } from '../types';
import { formatCurrency, formatShortDate } from '../utils/format';

interface RevenueTrendChartProps {
  data: SalesTrendPoint[];
}

const RevenueTrendChart = ({ data }: RevenueTrendChartProps) => {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F3E7A" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#2F3E7A" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#E4E7EE" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fontSize: 11, fill: '#5B6478' }}
            axisLine={{ stroke: '#E4E7EE' }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
            tick={{ fontSize: 11, fill: '#5B6478' }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatCurrency(value), name === 'revenue' ? 'Revenue' : 'Profit']}
            labelFormatter={(label) => formatShortDate(label as string)}
            contentStyle={{ borderRadius: 8, borderColor: '#E4E7EE', fontSize: 12 }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#2F3E7A" strokeWidth={2} fill="url(#revenueFill)" />
          <Area type="monotone" dataKey="profit" stroke="#0F9D74" strokeWidth={1.5} fillOpacity={0} strokeDasharray="4 3" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueTrendChart;
