export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-center">
        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} App. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
