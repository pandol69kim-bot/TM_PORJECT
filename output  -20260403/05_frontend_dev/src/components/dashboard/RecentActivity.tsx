export interface ActivityItem {
  id: string;
  label: string;
  status: string;
  statusColor: 'green' | 'yellow' | 'red' | 'gray' | 'blue';
  time?: string;
}

interface RecentActivityProps {
  items: ActivityItem[];
  title?: string;
}

const statusColors = {
  green: 'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-gray-100 text-gray-600',
  blue: 'bg-blue-100 text-blue-700',
};

export function RecentActivity({ items, title = '최근 활동' }: RecentActivityProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">활동 내역이 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <span className="text-sm text-gray-700 truncate mr-2">{item.label}</span>
              <div className="flex items-center gap-2 shrink-0">
                {item.time && <span className="text-xs text-gray-400">{item.time}</span>}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[item.statusColor]}`}>
                  {item.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
