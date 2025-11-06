import { SidebarProvider } from '@/components/ui/sidebar';
import { Provider as JotaiProvider } from 'jotai';
import type { PropsWithChildren } from 'react';
import Toaster from '@/components/ui/toast';
import { ThemeProvider } from 'next-themes';

export function ClientProviders({ children }: PropsWithChildren) {
  return (
    <JotaiProvider>
      <ThemeProvider attribute="class" enableSystem disableTransitionOnChange defaultTheme="system">
        <SidebarProvider>
          {children}
          <Toaster />
        </SidebarProvider>
      </ThemeProvider>
    </JotaiProvider>
  );
}
