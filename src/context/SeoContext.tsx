import { createContext, useContext, type ReactNode } from 'react';

export interface ResolvedSeo {
  title: string;
  description: string;
  url: string;
  image?: string;
  robots: string;
  jsonLd: object[];
}

export type SeoCollector = (data: ResolvedSeo) => void;

const SeoCollectorContext = createContext<SeoCollector | null>(null);

export function SeoCollectorProvider({ onCollect, children }: { onCollect: SeoCollector; children: ReactNode }) {
  return <SeoCollectorContext.Provider value={onCollect}>{children}</SeoCollectorContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSeoCollector() {
  return useContext(SeoCollectorContext);
}
