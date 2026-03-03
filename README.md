# You've Been Framed - Picture Framing Business Management

A comprehensive Electron desktop application for managing a picture framing business. This application allows you to create quotes, manage jobs, track customer information, and configure frame materials, mounts, and glass types.

## Features

### Quote Management

- Create new quotes with customer details
- Capture frame dimensions (width and height)
- Select frame material, mount material, and glass type
- Add detailed notes and descriptions
- Automatic price calculation based on dimensions and materials
- Store quotes for future reference

### Job Tracking

- Convert quotes to confirmed jobs
- Schedule jobs with dates
- Mark jobs as completed
- Track job status throughout the workflow

### Search & Retrieval

- Search quotes by customer name, email, or phone number
- Search by description
- Filter by date range
- Quick access to all quote details

### Configuration Management

- Configure frame materials with pricing per inch
- Configure mount materials with pricing per square inch
- Configure glass types with pricing per square inch
- Edit and delete materials as needed
- All changes persist across application restarts

### Customer Management

- Store customer contact information (name, email, phone)
- Quick lookup of previous orders
- Complete order history

## Technology Stack

- **Electron**: Cross-platform desktop application framework
- **React**: User interface library
- **TypeScript**: Type-safe JavaScript
- **SQLite**: Local database for data persistence
- **better-sqlite3**: Synchronous SQLite3 bindings for Node.js

## Installation

### Prerequisites

- Node.js (version 18 or higher)
- npm (comes with Node.js)

### Setup Instructions

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Run in Development Mode**

   ```bash
   npm run dev
   ```

   This will start both the React development server and the Electron application. The app will open automatically with developer tools enabled.

3. **Build for Production**

   ```bash
   npm run build
   ```

4. **Package the Application**
   ```bash
   npm run package
   ```
   This will create a distributable Windows executable in the `release` folder.

## Usage Guide

### Creating a Quote

1. Click "New Quote" in the sidebar
2. Enter customer information:
   - Name
   - Email address
   - Phone number
3. Enter frame specifications:
   - Width and height (in inches)
   - Select frame material
   - Select mount material
   - Select glass type
4. Add optional description and notes
5. The price will be automatically calculated
6. Select status (Quote, Confirmed Job, or Completed)
7. Optionally add a scheduled date
8. Click "Create Quote"

### Viewing and Managing Quotes

1. Click "All Quotes & Jobs" in the sidebar
2. Filter by status using the filter buttons (All, Quotes, Jobs, Completed)
3. Click "View" on any quote to see full details
4. In the detail modal, click "Edit Quote" to make changes
5. Update any fields and click "Save Changes"

### Searching for Quotes

1. Click "Search" in the sidebar
2. Enter search terms (name, email, phone, or description)
3. Optionally set a date range
4. Click "Search"
5. View results and click on any quote to see details

### Configuration

1. Click "Configuration" in the sidebar
2. Add new options:
   - Select type (Frame Material, Mount Material, or Glass Type)
   - Enter name
   - Enter price per unit (£)
   - Click "Add Option"
3. Edit existing options by clicking "Edit"
4. Delete options by clicking "Delete"

## Data Storage

All data is stored locally in an SQLite database located in your user data directory:

- Windows: `%APPDATA%/youve-been-framed/framing.db`

The database is automatically created on first run and includes default materials:

**Frame Materials:**

- Oak Wood (£15.00/inch)
- Pine Wood (£10.00/inch)
- Metal Silver (£20.00/inch)
- Metal Black (£20.00/inch)
- Ornate Gold (£35.00/inch)

**Mount Materials:**

- Standard White (£5.00/sq in)
- Cream (£5.00/sq in)
- Black (£6.00/sq in)
- Ivory (£7.00/sq in)
- No Mount (£0.00)

**Glass Types:**

- Standard Glass (£10.00/sq in)
- Anti-Glare Glass (£25.00/sq in)
- UV Protection Glass (£30.00/sq in)
- Acrylic (£15.00/sq in)
- Museum Glass (£50.00/sq in)

## Pricing Calculation

The application automatically calculates prices based on:

- **Frame cost** = Perimeter (width + height × 2) × Frame material price per inch
- **Mount cost** = Area (width × height) × Mount material price per square inch
- **Glass cost** = Area (width × height) × Glass type price per square inch
- **Total price** = Frame cost + Mount cost + Glass cost

You can manually adjust the calculated price before saving.

## Development

### Project Structure

```
YouveBeenFramed/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.ts
│   │   └── preload.ts
│   ├── database/       # SQLite database layer
│   │   └── database.ts
│   └── renderer/       # React frontend
│       ├── components/
│       │   ├── NewQuote.tsx
│       │   ├── QuotesList.tsx
│       │   ├── QuoteModal.tsx
│       │   ├── SearchQuotes.tsx
│       │   └── Configuration.tsx
│       ├── App.tsx
│       ├── index.tsx
│       ├── types.ts
│       └── styles.css
├── package.json
├── tsconfig.json
├── webpack.renderer.config.js
└── README.md
```

### Available Scripts

- `npm run dev` - Run in development mode
- `npm run dev:react` - Start React dev server only
- `npm run dev:electron` - Start Electron only
- `npm run build` - Build for production
- `npm run build:react` - Build React app
- `npm run build:electron` - Build Electron main process
- `npm run package` - Package application for distribution

## Troubleshooting

### Database Issues

If you encounter database errors, you can delete the database file to reset it. The application will recreate it with default values on next launch.

### Build Issues

- Ensure all dependencies are installed: `npm install`
- Clear the dist folder and rebuild: `rm -rf dist && npm run build`
- For SQLite issues on Windows, you may need to install build tools: `npm install --global windows-build-tools`

## Future Enhancements

Potential features for future versions:

- PDF quote generation
- Email integration
- Multi-user support
- Backup and restore functionality
- Reports and analytics
- Image attachment for projects
- Customer history view
- Inventory management

## Support

For issues or questions, please refer to the documentation or contact support.

## License

MIT License - Feel free to modify and distribute as needed for your business.
