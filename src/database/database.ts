import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

export interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
}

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

export class DatabaseService {
  private db: Database.Database;
  private currentVersion = 1; // Increment this when you add migrations

  constructor() {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'framing.db');
    this.db = new Database(dbPath);
    this.initDatabase();
    this.runMigrations();
  }

  private initDatabase() {
    // Create migrations tracking table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create quotes table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS quotes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customerName TEXT NOT NULL,
        customerEmail TEXT NOT NULL,
        customerPhone TEXT NOT NULL,
        width REAL NOT NULL,
        height REAL NOT NULL,
        frameMaterial TEXT NOT NULL,
        mountMaterial TEXT NOT NULL,
        glassType TEXT NOT NULL,
        description TEXT,
        notes TEXT,
        price REAL DEFAULT 0,
        status TEXT DEFAULT 'quote',
        scheduledDate TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create config_options table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS config_options (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        pricePerUnit REAL DEFAULT 0,
        active INTEGER DEFAULT 1
      )
    `);

    // Insert default options if table is empty
    const count = this.db.prepare('SELECT COUNT(*) as count FROM config_options').get() as { count: number };
    if (count.count === 0) {
      this.insertDefaultOptions();
    }
  }

  private insertDefaultOptions() {
    const insert = this.db.prepare(`
      INSERT INTO config_options (type, name, pricePerUnit) VALUES (?, ?, ?)
    `);

    // Default frame materials (price per linear meter)
    insert.run('frame', 'Oak Wood', 50.00);
    insert.run('frame', 'Pine Wood', 30.00);
    insert.run('frame', 'Metal Silver', 60.00);
    insert.run('frame', 'Metal Black', 60.00);
    insert.run('frame', 'Ornate Gold', 100.00);

    // Default mount materials (price per square meter)
    insert.run('mount', 'Standard White', 25.00);
    insert.run('mount', 'Cream', 25.00);
    insert.run('mount', 'Black', 30.00);
    insert.run('mount', 'Ivory', 35.00);
    insert.run('mount', 'No Mount', 0.00);

    // Default glass types (price per square meter)
    insert.run('glass', 'Standard Glass', 50.00);
    insert.run('glass', 'Anti-Glare Glass', 120.00);
    insert.run('glass', 'UV Protection Glass', 150.00);
    insert.run('glass', 'Acrylic', 80.00);
    insert.run('glass', 'Museum Glass', 250.00);
  }

  private getCurrentSchemaVersion(): number {
    try {
      const result = this.db.prepare('SELECT MAX(version) as version FROM schema_migrations').get() as { version: number | null };
      return result.version || 0;
    } catch (error) {
      return 0;
    }
  }

  private recordMigration(version: number): void {
    this.db.prepare('INSERT INTO schema_migrations (version) VALUES (?)').run(version);
  }

  private runMigrations(): void {
    const currentVersion = this.getCurrentSchemaVersion();
    
    // Run migrations sequentially
    if (currentVersion < 1) {
      // Migration 1: Initial schema (already created in initDatabase)
      this.recordMigration(1);
    }

    // Example future migrations:
    // if (currentVersion < 2) {
    //   // Migration 2: Add new column
    //   this.db.exec(`ALTER TABLE quotes ADD COLUMN discount REAL DEFAULT 0`);
    //   this.recordMigration(2);
    // }
    //
    // if (currentVersion < 3) {
    //   // Migration 3: Add new table
    //   this.db.exec(`
    //     CREATE TABLE invoices (
    //       id INTEGER PRIMARY KEY AUTOINCREMENT,
    //       quote_id INTEGER,
    //       invoice_date TEXT,
    //       FOREIGN KEY(quote_id) REFERENCES quotes(id)
    //     )
    //   `);
    //   this.recordMigration(3);
    // }
  }

  // Quote operations
  createQuote(quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO quotes (
        customerName, customerEmail, customerPhone, width, height,
        frameMaterial, mountMaterial, glassType, description, notes,
        price, status, scheduledDate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      quote.customerName,
      quote.customerEmail,
      quote.customerPhone,
      quote.width,
      quote.height,
      quote.frameMaterial,
      quote.mountMaterial,
      quote.glassType,
      quote.description,
      quote.notes,
      quote.price,
      quote.status,
      quote.scheduledDate || null
    );

    return result.lastInsertRowid as number;
  }

  getQuote(id: number): Quote | undefined {
    const stmt = this.db.prepare('SELECT * FROM quotes WHERE id = ?');
    return stmt.get(id) as Quote | undefined;
  }

  getAllQuotes(): Quote[] {
    const stmt = this.db.prepare('SELECT * FROM quotes ORDER BY createdAt DESC');
    return stmt.all() as Quote[];
  }

  updateQuote(id: number, quote: Partial<Quote>): void {
    const fields: string[] = [];
    const values: any[] = [];

    Object.keys(quote).forEach(key => {
      if (key !== 'id' && key !== 'createdAt') {
        fields.push(`${key} = ?`);
        values.push(quote[key as keyof Quote]);
      }
    });

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE quotes SET ${fields.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);
  }

  deleteQuote(id: number): void {
    const stmt = this.db.prepare('DELETE FROM quotes WHERE id = ?');
    stmt.run(id);
  }

  searchQuotes(searchTerm: string, startDate?: string, endDate?: string): Quote[] {
    let query = `
      SELECT * FROM quotes WHERE (
        customerName LIKE ? OR
        customerEmail LIKE ? OR
        customerPhone LIKE ? OR
        description LIKE ?
      )
    `;

    const params: any[] = [
      `%${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`
    ];

    if (startDate) {
      query += ' AND date(createdAt) >= date(?)';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND date(createdAt) <= date(?)';
      params.push(endDate);
    }

    query += ' ORDER BY createdAt DESC';

    const stmt = this.db.prepare(query);
    return stmt.all(...params) as Quote[];
  }

  // Config operations
  getConfigOptions(type?: 'frame' | 'mount' | 'glass'): ConfigOption[] {
    let query = 'SELECT * FROM config_options WHERE active = 1';
    if (type) {
      query += ' AND type = ?';
      const stmt = this.db.prepare(query);
      return stmt.all(type) as ConfigOption[];
    }
    const stmt = this.db.prepare(query);
    return stmt.all() as ConfigOption[];
  }

  createConfigOption(option: Omit<ConfigOption, 'id'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO config_options (type, name, pricePerUnit, active)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(
      option.type,
      option.name,
      option.pricePerUnit,
      option.active ? 1 : 0
    );

    return result.lastInsertRowid as number;
  }

  updateConfigOption(id: number, option: Partial<ConfigOption>): void {
    const fields: string[] = [];
    const values: any[] = [];

    Object.keys(option).forEach(key => {
      if (key !== 'id') {
        fields.push(`${key} = ?`);
        if (key === 'active') {
          values.push(option[key as keyof ConfigOption] ? 1 : 0);
        } else {
          values.push(option[key as keyof ConfigOption]);
        }
      }
    });

    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE config_options SET ${fields.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);
  }

  deleteConfigOption(id: number): void {
    const stmt = this.db.prepare('UPDATE config_options SET active = 0 WHERE id = ?');
    stmt.run(id);
  }

  close(): void {
    this.db.close();
  }
}
