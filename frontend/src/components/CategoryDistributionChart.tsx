import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { CategoryDistribution } from '../types';
import { formatNumber } from '../utils/format';

interface CategoryDistributionChartProps {
  data: CategoryDistribution[];
}

const COLORS = ['#2F3E7A', '#0F9D74', '#D97706', '#4C5FA8', '#8B93B8', '#DC2626'];

const CategoryDistributionChart = ({ data }: CategoryDistributionChartProps) => {
  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-ledger-slate">
        No product categories yet.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="productCount"
            nameKey="category"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={COLORS[index % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, _name: string, item) => [
              `${formatNumber(value)} products`,
              item.payload.category,
            ]}
            contentStyle={{ borderRadius: 8, borderColor: '#E4E7EE', fontSize: 12 }}
          />
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="right"
            iconType="circle"
            wrapperStyle={{ fontSize: 12, color: '#5B6478' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryDistributionChart;
