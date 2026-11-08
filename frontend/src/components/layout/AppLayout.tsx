import Sidebar from '@/components/sidebar/Sidebar';
import { ReactNode } from 'react';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="h-full flex bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto bg-background selection:bg-primary/20">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;

