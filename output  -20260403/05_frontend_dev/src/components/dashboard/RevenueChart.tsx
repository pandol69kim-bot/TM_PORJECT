'use client';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface ChartDataPoint {
  name: string;
  value: number;
  value2?: number;
}

interface RevenueChartProps {
  data: ChartDataPoint[];
  type?: 'line' | 'bar';
  title?: string;
  label?: string;
  label2?: string;
}

export function RevenueChart({
  data,
  type = 'line',
  title = '매출 추이',
  label = '매출',
  label2,
}: RevenueChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        {type === 'line' ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number | string) => (typeof v === 'number' ? v.toLocaleString() : v)} />
            {label2 && <Legend />}
            <Line type="monotone" dataKey="value" name={label} stroke="#3b82f6" strokeWidth={2} dot={false} />
            {label2 && (
              <Line type="monotone" dataKey="value2" name={label2} stroke="#10b981" strokeWidth={2} dot={false} />
            )}
          </LineChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number | string) => (typeof v === 'number' ? v.toLocaleString() : v)} />
            {label2 && <Legend />}
            <Bar dataKey="value" name={label} fill="#3b82f6" radius={[4, 4, 0, 0]} />
            {label2 && <Bar dataKey="value2" name={label2} fill="#10b981" radius={[4, 4, 0, 0]} />}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
