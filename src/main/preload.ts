import { contextBridge, ipcRenderer } from 'electron';

console.log('Preload script starting...');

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

contextBridge.exposeInMainWorld('electronAPI', {
  // Quote operations
  createQuote: (quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>) =>
    ipcRenderer.invoke('quote:create', quote),
  
  getQuote: (id: number) =>
    ipcRenderer.invoke('quote:get', id),
  
  getAllQuotes: () =>
    ipcRenderer.invoke('quote:getAll'),
  
  updateQuote: (id: number, quote: Partial<Quote>) =>
    ipcRenderer.invoke('quote:update', id, quote),
  
  deleteQuote: (id: number) =>
    ipcRenderer.invoke('quote:delete', id),
  
  searchQuotes: (searchTerm: string, startDate?: string, endDate?: string) =>
    ipcRenderer.invoke('quote:search', searchTerm, startDate, endDate),

  // Config operations
  getConfigOptions: (type?: 'frame' | 'mount' | 'glass') =>
    ipcRenderer.invoke('config:getOptions', type),
  
  createConfigOption: (option: Omit<ConfigOption, 'id'>) =>
    ipcRenderer.invoke('config:create', option),
  
  updateConfigOption: (id: number, option: Partial<ConfigOption>) =>
    ipcRenderer.invoke('config:update', id, option),
  
  deleteConfigOption: (id: number) =>
    ipcRenderer.invoke('config:delete', id),

  // Export operations
  exportCsv: (csvContent: string, filename: string) =>
    ipcRenderer.invoke('export-csv', csvContent, filename),
  
  printToPdf: (htmlContent: string, filename: string) =>
    ipcRenderer.invoke('print-to-pdf', htmlContent, filename)
});

console.log('Preload script completed - electronAPI exposed to window');
