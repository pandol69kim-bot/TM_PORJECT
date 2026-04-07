'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { logout } from '@/store/slices/authSlice';

const navItems = [
  { href: '/dashboard', label: '대시보드' },
  { href: '/business', label: '비즈니스 분석' },
  { href: '/crm', label: '고객 관리' },
  { href: '/marketing', label: '마케팅' },
  { href: '/operations', label: '운영 관리' },
  { href: '/settings', label: '설정' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);

  const handleLogout = () => {
    dispatch(logout());
  };

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col min-h-screen">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold">AI 활용 시스템</h2>
        {user && <p className="text-sm text-gray-400 mt-1">{user.name}</p>}
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              pathname === item.href
                ? 'bg-gray-700 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors text-left"
        >
          로그아웃
        </button>
      </div>
    </aside>
  );
}
