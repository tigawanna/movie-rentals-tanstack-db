import { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { dbQueryClient } from './client';

export function TanStackDBProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={dbQueryClient}>
      {children}
    </QueryClientProvider>
  );
}
