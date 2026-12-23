import type { LayoutProps } from '../types/LayoutProps';

export function EntryLayout({ children }: LayoutProps) {
  return (
    <main className="min-h-screen bg-torchlight px-6 py-10 text-lg text-chalk sm:p-20">
      <div className="grid max-w-md gap-8">
        <h1 className="text-5xl leading-none font-bold text-torch">VTT</h1>
        {children}
      </div>
    </main>
  );
}
