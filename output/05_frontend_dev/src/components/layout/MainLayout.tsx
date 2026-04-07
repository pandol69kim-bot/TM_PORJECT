'use client';

import { useEffect } from 'react';
import Sidebar from './Sidebar';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { toggleSidebar, setSidebarOpen } from '@/store/slices/uiSlice';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);
  const { user } = useAppSelector((state) => state.auth);

  // 초기 및 리사이즈 시 브레이크포인트 기준으로 사이드바 자동 동기화
  // 모바일(<lg): 닫힘 / 데스크탑(lg+): 열림
  useEffect(() => {
    const sync = () => dispatch(setSidebarOpen(window.innerWidth >= 1024));
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [dispatch]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Skip Navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2
          focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white
          focus:rounded-md focus:text-sm focus:shadow-md"
      >
        본문 바로가기
      </a>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm h-16 flex items-center px-4 sm:px-6">
          <div className="flex items-center justify-between w-full">
            {/* 햄버거 + 로고 */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => dispatch(toggleSidebar())}
                className="p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                aria-label={sidebarOpen ? '사이드바 닫기' : '사이드바 열기'}
              >
                <svg className="w-5 h-5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <span className="text-base font-bold text-gray-900 hidden sm:block">AI 활용 시스템</span>
              </div>
            </div>

            {/* 사용자 아바타 */}
            {user && (
              <div className="flex items-center gap-3">
                <span className="hidden sm:block text-sm text-gray-500">{user.email ?? user.name}</span>
                <div
                  className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center
                    text-sm font-semibold text-blue-700"
                  aria-hidden="true"
                >
                  {(user.name ?? user.email ?? 'U').charAt(0).toUpperCase()}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8 focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
