import type React from 'react';

export interface AppShellProps {
  sidebar: React.ReactNode;
  mobileHeader: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ sidebar, mobileHeader, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#18181B]">
      {sidebar}

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        {mobileHeader}

        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="mx-auto w-full max-w-[740px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
