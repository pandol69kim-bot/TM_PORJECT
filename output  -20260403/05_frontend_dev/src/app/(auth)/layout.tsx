export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {children}
      </div>
      <footer className="mt-8 text-xs text-gray-400 text-center">
        &copy; 2026 AI 활용 시스템. All rights reserved.
      </footer>
    </div>
  );
}
