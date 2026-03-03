# Quick Start Guide

## Initial Setup (First Time Only)

1. **Open PowerShell/Terminal in this directory**

2. **Install all dependencies:**

   ```powershell
   npm install
   ```

   This may take a few minutes as it downloads all required packages (React, Electron, TypeScript, SQLite, etc.)

3. **Start the development server:**

   ```powershell
   npm run dev
   ```

   The application will automatically open. You'll see:
   - A sidebar with navigation options
   - The main content area
   - Default frame materials, mounts, and glass types pre-configured

## Daily Usage

Simply run:

```powershell
npm run dev
```

## Building for Production

To create a standalone Windows executable:

```powershell
npm run build
npm run package
```

The executable will be created in the `release` folder.

## Troubleshooting

### If you see "npm install" errors:

- Make sure you have Node.js installed (version 18+)
- Download from: https://nodejs.org/

### If the app doesn't start:

- Close all terminals
- Open a fresh terminal
- Navigate to this folder
- Run `npm run dev` again

### If you see database errors:

The database will be automatically created in:
`%APPDATA%/youve-been-framed/framing.db`

You can delete this file to reset the database if needed.

## First Steps After Starting

1. **Check Configuration** - Click "Configuration" to see the default materials and prices
2. **Create a Quote** - Click "New Quote" to create your first quote
3. **View Quotes** - Click "All Quotes & Jobs" to see all saved quotes
4. **Search** - Use the search feature to find quotes by customer name, date, etc.

## Need Help?

See the main README.md file for detailed documentation.
