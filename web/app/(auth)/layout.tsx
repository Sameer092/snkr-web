import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <header className="p-6">
        <Link href="/" className="inline-flex items-center gap-1 font-black text-xl tracking-tight">
          <span className="text-white">SNK</span><span className="text-brand-500">R</span>
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}
