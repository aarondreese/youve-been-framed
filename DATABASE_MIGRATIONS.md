# Database Migration Guide

## Overview

The application uses a migration system to safely update the database structure across versions. The database tracks which migrations have been applied, so existing installations can be upgraded without losing data.

## How It Works

1. **Schema Version Tracking**: The `schema_migrations` table tracks which migrations have been applied
2. **Sequential Migrations**: Migrations run in order, only applying those not yet recorded
3. **Safe Updates**: Existing data is preserved when the structure changes

## Adding a New Migration

When you need to change the database structure in a future version:

### Step 1: Increment the Version

In `src/database/database.ts`, update the current version:

```typescript
private currentVersion = 2; // Increment from 1 to 2
```

### Step 2: Add Migration Code

In the `runMigrations()` method, add your migration:

```typescript
private runMigrations(): void {
  const currentVersion = this.getCurrentSchemaVersion();

  if (currentVersion < 1) {
    this.recordMigration(1);
  }

  // Add new migration here:
  if (currentVersion < 2) {
    // Example: Add a new column
    this.db.exec(`ALTER TABLE quotes ADD COLUMN discount REAL DEFAULT 0`);
    this.recordMigration(2);
  }
}
```

## Common Migration Examples

### Adding a Column

```typescript
if (currentVersion < 2) {
  this.db.exec(`ALTER TABLE quotes ADD COLUMN discount REAL DEFAULT 0`);
  this.recordMigration(2);
}
```

### Creating a New Table

```typescript
if (currentVersion < 3) {
  this.db.exec(`
    CREATE TABLE invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quote_id INTEGER,
      invoice_number TEXT,
      invoice_date TEXT,
      paid INTEGER DEFAULT 0,
      FOREIGN KEY(quote_id) REFERENCES quotes(id)
    )
  `);
  this.recordMigration(3);
}
```

### Adding an Index

```typescript
if (currentVersion < 4) {
  this.db.exec(`CREATE INDEX idx_quotes_status ON quotes(status)`);
  this.recordMigration(4);
}
```

### Modifying Data

```typescript
if (currentVersion < 5) {
  // Add column first
  this.db.exec(`ALTER TABLE quotes ADD COLUMN tax_rate REAL DEFAULT 0.20`);

  // Update existing rows
  this.db.exec(`UPDATE quotes SET tax_rate = 0.20 WHERE tax_rate = 0`);

  this.recordMigration(5);
}
```

### Creating a Backup Column (for complex changes)

```typescript
if (currentVersion < 6) {
  // SQLite doesn't support DROP COLUMN, so we create a new table
  this.db.exec(`
    CREATE TABLE quotes_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      -- ... other columns with modifications ...
    )
  `);

  // Copy data
  this.db.exec(`
    INSERT INTO quotes_new SELECT 
      id, customerName, /* ... */
    FROM quotes
  `);

  // Drop old and rename new
  this.db.exec(`DROP TABLE quotes`);
  this.db.exec(`ALTER TABLE quotes_new RENAME TO quotes`);

  this.recordMigration(6);
}
```

## Testing Migrations

Before releasing a new version:

1. **Test on fresh install**: The app should work with a brand new database
2. **Test on existing data**: Copy a production database and verify the migration runs correctly
3. **Test data integrity**: Verify all existing quotes/jobs are preserved
4. **Test rollback safety**: Ensure you can't accidentally run migrations twice

## Version Release Checklist

- [ ] Increment `currentVersion` number
- [ ] Add migration code with version check
- [ ] Test on fresh database
- [ ] Test on database with existing data
- [ ] Update version in `package.json`
- [ ] Build and package installer
- [ ] Test installer upgrade on machine with previous version

## SQLite Limitations

**Note**: SQLite has limited ALTER TABLE support:

- ✅ Can ADD COLUMN
- ✅ Can RENAME COLUMN (SQLite 3.25.0+)
- ✅ Can RENAME TABLE
- ❌ Cannot DROP COLUMN (requires creating new table and copying data)
- ❌ Cannot ALTER COLUMN type (requires creating new table and copying data)

For complex changes, use the "create new table, copy data, swap tables" pattern shown above.

## Checking Current Schema Version

Users can check which migrations have been applied by querying:

```sql
SELECT * FROM schema_migrations ORDER BY version;
```

This shows all migrations that have been applied to their database.
