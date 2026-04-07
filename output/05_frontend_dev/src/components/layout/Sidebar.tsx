'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { logout } from '@/store/slices/authSlice';
import { toggleSidebar } from '@/store/slices/uiSlice';

const navItems = [
  { href: '/dashboard', label: '대시보드' },
  { href: '/business', label: '비즈니스 분석' },
  { href: '/crm', label: '고객 관리' },
  { href: '/marketing', label: '마케팅' },
  { href: '/shorts', label: '유튜브 쇼츠' },
  { href: '/operations', label: '운영 관리' },
  { href: '/prompt-manager', label: '프롬프트 관리' },
  { href: '/orchestration', label: '오케스트레이션 관리' },
  { href: '/settings', label: '설정' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  return (
    <>
      {/* 모바일 백드롭: sidebarOpen이고 lg 미만일 때만 표시 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          aria-hidden="true"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      {/*
        모바일 (<lg):
          - fixed overlay (flex 흐름 미포함)
          - 열림: translate-x-0 / 닫힘: -translate-x-full (슬라이드 in/out)
        데스크탑 (lg+):
          - sticky (flex 흐름 포함, w-64 공간 차지)
          - 열림: 보임 / 닫힘: lg:hidden (공간도 사라짐)
      */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-gray-900 text-white
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:z-auto lg:shrink-0
          ${sidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:hidden lg:translate-x-0'}
        `}
        aria-label="사이드바"
      >
        {/* 로고 + 사용자 */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-white" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <span className="text-base font-bold text-white">AI 활용 시스템</span>
          </div>
          {user && <p className="text-xs text-gray-400 pl-9">{user.name}</p>}
        </div>

        {/* 네비게이션 */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto" aria-label="사이드바 메뉴">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                if (window.innerWidth < 1024) dispatch(toggleSidebar());
              }}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset
                ${pathname === item.href
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* 로그아웃 */}
        <div className="p-3 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700
              rounded-md transition-colors text-left
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
          >
            로그아웃
          </button>
        </div>
      </aside>
    </>
  );
}
