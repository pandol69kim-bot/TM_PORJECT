'use client';

interface CustomerFiltersProps {
  segment: string;
  search: string;
  onSegmentChange: (segment: string) => void;
  onSearchChange: (search: string) => void;
}

const segments = [
  { value: '', label: '전체' },
  { value: 'vip', label: 'VIP' },
  { value: 'regular', label: '일반' },
  { value: 'new', label: '신규' },
  { value: 'at_risk', label: '이탈 위험' },
];

export function CustomerFilters({ segment, search, onSegmentChange, onSearchChange }: CustomerFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="flex gap-1">
        {segments.map((s) => (
          <button
            key={s.value}
            onClick={() => onSegmentChange(s.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
              segment === s.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="이름, 이메일, 회사 검색..."
        className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
      />
    </div>
  );
}
