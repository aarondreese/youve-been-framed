import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import { DatabaseService, Quote, ConfigOption } from '../database/database';

let mainWindow: BrowserWindow | null = null;
let dbService: DatabaseService;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadFile(path.join(__dirname, '../index.html'));
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  dbService = new DatabaseService();
  setupIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (dbService) {
      dbService.close();
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (dbService) {
    dbService.close();
  }
});

function setupIpcHandlers() {
  // Quote handlers
  ipcMain.handle('quote:create', async (_, quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>) => {
    return dbService.createQuote(quote);
  });

  ipcMain.handle('quote:get', async (_, id: number) => {
    return dbService.getQuote(id);
  });

  ipcMain.handle('quote:getAll', async () => {
    return dbService.getAllQuotes();
  });

  ipcMain.handle('quote:update', async (_, id: number, quote: Partial<Quote>) => {
    dbService.updateQuote(id, quote);
    return true;
  });

  ipcMain.handle('quote:delete', async (_, id: number) => {
    dbService.deleteQuote(id);
    return true;
  });

  ipcMain.handle('quote:search', async (_, searchTerm: string, startDate?: string, endDate?: string) => {
    return dbService.searchQuotes(searchTerm, startDate, endDate);
  });

  // Config handlers
  ipcMain.handle('config:getOptions', async (_, type?: 'frame' | 'mount' | 'glass') => {
    return dbService.getConfigOptions(type);
  });

  ipcMain.handle('config:create', async (_, option: Omit<ConfigOption, 'id'>) => {
    return dbService.createConfigOption(option);
  });

  ipcMain.handle('config:update', async (_, id: number, option: Partial<ConfigOption>) => {
    dbService.updateConfigOption(id, option);
    return true;
  });

  ipcMain.handle('config:delete', async (_, id: number) => {
    dbService.deleteConfigOption(id);
    return true;
  });

  // Export CSV handler
  ipcMain.handle('export-csv', async (_, csvContent: string, filename: string) => {
    try {
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: 'Export Quotes to CSV',
        defaultPath: path.join(app.getPath('documents'), filename),
        filters: [
          { name: 'CSV Files', extensions: ['csv'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (canceled || !filePath) {
        return null;
      }

      fs.writeFileSync(filePath, csvContent, 'utf-8');
      return filePath;
    } catch (error) {
      console.error('Error exporting CSV:', error);
      throw error;
    }
  });

  // Print to PDF handler
  ipcMain.handle('print-to-pdf', async (_, htmlContent: string, filename: string) => {
    try {
      const { canceled, filePath } = await dialog.showSaveDialog({
        title: 'Save Quote as PDF',
        defaultPath: path.join(app.getPath('documents'), filename),
        filters: [
          { name: 'PDF Files', extensions: ['pdf'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (canceled || !filePath) {
        return null;
      }

      // Create a hidden window to render the HTML
      const pdfWindow = new BrowserWindow({
        show: false,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      });

      // Load the HTML content
      await pdfWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);

      // Generate PDF
      const pdfData = await pdfWindow.webContents.printToPDF({
        printBackground: true,
        margins: {
          top: 0,
          bottom: 0,
          left: 0,
          right: 0
        }
      });

      // Save the PDF
      fs.writeFileSync(filePath, pdfData);

      // Close the hidden window
      pdfWindow.close();

      return filePath;
    } catch (error) {
      console.error('Error printing to PDF:', error);
      throw error;
    }
  });
}
