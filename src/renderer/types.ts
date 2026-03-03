export interface Quote {
  id?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  width: number;
  height: number;
  frameMaterial: string;
  mountMaterial: string;
  glassType: string;
  description: string;
  notes: string;
  price: number;
  status: 'quote' | 'job' | 'completed';
  scheduledDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConfigOption {
  id?: number;
  type: 'frame' | 'mount' | 'glass';
  name: string;
  pricePerUnit: number;
  active: boolean;
}

export interface ElectronAPI {
  createQuote: (quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>) => Promise<number>;
  getQuote: (id: number) => Promise<Quote | undefined>;
  getAllQuotes: () => Promise<Quote[]>;
  updateQuote: (id: number, quote: Partial<Quote>) => Promise<boolean>;
  deleteQuote: (id: number) => Promise<boolean>;
  searchQuotes: (searchTerm: string, startDate?: string, endDate?: string) => Promise<Quote[]>;
  getConfigOptions: (type?: 'frame' | 'mount' | 'glass') => Promise<ConfigOption[]>;
  createConfigOption: (option: Omit<ConfigOption, 'id'>) => Promise<number>;
  updateConfigOption: (id: number, option: Partial<ConfigOption>) => Promise<boolean>;
  deleteConfigOption: (id: number) => Promise<boolean>;
  exportCsv: (csvContent: string, filename: string) => Promise<string | null>;
  printToPdf: (htmlContent: string, filename: string) => Promise<string | null>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
