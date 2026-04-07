interface KPICardProps {
  title: string;
  value: number | string;
  change?: number;
  unit?: string;
  color?: 'blue' | 'green' | 'yellow' | 'purple';
}

const colorClass = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  purple: 'bg-purple-50 text-purple-600',
};

export function KPICard({ title, value, change, unit, color = 'blue' }: KPICardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${colorClass[color]}`}>
          {color === 'blue' ? '고객' : color === 'green' ? '캠페인' : color === 'yellow' ? '업무' : '인사이트'}
        </span>
      </div>
      <div className="flex items-end justify-between">
        <p className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
          {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
        </p>
        {change !== undefined && (
          <span
            className={`text-xs font-medium flex items-center gap-0.5 ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isPositive ? '▲' : '▼'} {Math.abs(change)}%
          </span>
        )}
      </div>
    </div>
  );
}
