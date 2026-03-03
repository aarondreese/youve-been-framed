# Distribution Guide: You've Been Framed

## Multi-Platform Distribution

Your application can be packaged for both Windows and macOS.

### Platform-Specific Build Commands

**Windows (current platform):**
```bash
npm run build
npm run package
```

**macOS (requires Mac or CI/CD):**
```bash
npm run build
npm run package:mac
```

**All platforms:**
```bash
npm run build
npm run package:all
```

### Location of Distributable Files

After building, the packaged applications are in:

```
D:\development\YouveBeenFramed\release\
```

**Windows Files:**
- `You've Been Framed Setup 1.0.0.exe` - NSIS installer
- `You've Been Framed 1.0.0.exe` - Portable executable
- `win-unpacked/` - Unpacked application folder

**macOS Files** (when built on Mac):
- `You've Been Framed-1.0.0.dmg` - DMG installer (drag-to-Applications)
- `You've Been Framed-1.0.0-mac.zip` - ZIP archive with .app bundle
- `mac/` - Unpacked .app bundle

### How to Distribute

**For Windows Users:**

**Option 1: NSIS Installer (Recommended)**
1. Share `You've Been Framed Setup 1.0.0.exe`
2. User double-clicks to install with wizard
3. Creates Start Menu shortcuts automatically

**Option 2: Portable Executable**
1. Share `You've Been Framed 1.0.0.exe`
2. User can run directly without installation

**Option 3: Unpacked Folder**
1. Copy the entire `release\win-unpacked\` folder
2. Send via network share, USB drive, or ZIP
3. User runs `You've Been Framed.exe`

**For macOS Users:**

**Option 1: DMG Installer (Recommended)**
1. Share `You've Been Framed-1.0.0.dmg`
2. User double-clicks DMG
3. Drags app icon to Applications folder
4. Ejects DMG

**Option 2: ZIP Archive**
1. Share `You've Been Framed-1.0.0-mac.zip`
2. User extracts and moves .app to Applications

### Installation Instructions

**Windows:**

**Using NSIS Installer:**
1. Double-click `You've Been Framed Setup 1.0.0.exe`
2. Follow installation wizard
3. Choose installation directory
4. Launch from Start Menu or Desktop shortcut

**Using Portable Version:**
1. Copy `You've Been Framed 1.0.0.exe` to any location
2. Double-click to run (no installation)
3. Optionally create desktop shortcut

**macOS:**

**Using DMG Installer:**
1. Double-click `You've Been Framed-1.0.0.dmg`
2. Drag "You've Been Framed" icon to Applications folder
3. Eject the DMG
4. Open from Applications or Spotlight

**First Launch on macOS:**
- macOS may show "unidentified developer" warning
- Right-click app → "Open" → confirm to bypass
- Or: System Preferences → Security & Privacy → "Open Anyway"

### System Requirements

**Windows:**
- **Operating System:** Windows 10 or Windows 11
- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** ~300MB for the application
- **No other software required** - all dependencies are included

**macOS:**
- **Operating System:** macOS 10.13 (High Sierra) or later
- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** ~300MB for the application
- **Architecture:** Intel (x64) and Apple Silicon (ARM64) supported

### Important Notes

- **Database Location:**

  **Windows:**
  ```
  %APPDATA%\youve-been-framed\framing.db
  ```
  (Usually: `C:\Users\[Username]\AppData\Roaming\youve-been-framed\`)

  **macOS:**
  ```
  ~/Library/Application Support/youve-been-framed/framing.db
  ```
  (Full path: `/Users/[Username]/Library/Application Support/youve-been-framed/`)

- **Data is Separate:** Each user will have their own database. If you want to share data:
  - Close the application on both machines
  - Copy the database file from one machine to another
  - Place it in the same location (platform-specific path above)
  - Overwrite existing file if present

### Firewall / Security

**Windows:**
- The app may be blocked by Windows Defender or antivirus software because it's not digitally signed
- If blocked, you'll need to create an exception or "Allow" it to run
- This is normal for unsigned applications

**macOS:**
- macOS Gatekeeper will block unsigned apps by default
- Right-click the app → "Open" to bypass the warning
- Or go to System Preferences → Security & Privacy → "Open Anyway"

### Features Included

✅ Create and manage customer quotes
✅ Track jobs with calendar view
✅ Schedule jobs with color-coded dates (overdue/today/future)
✅ Search quotes by customer details or date range
✅ Print professional quotes
✅ Configure frame materials, mount options, and glass types
✅ Metric measurements (cm) with 0.05cm precision
✅ Pricing per linear meter (frames) and square meter (glass/mount)
✅ UK pound currency (£)

### Troubleshooting

**Windows:**

"Windows protected your PC" message:
- Click "More info"
- Click "Run anyway"

App won't start:
- Make sure all files in the folder are present
- Try running as Administrator (right-click > Run as administrator)
- Check that Windows 10/11 is fully updated

**macOS:**

"Cannot open because it is from an unidentified developer":
- Right-click app → "Open" → "Open" again
- Or: System Preferences → Security & Privacy → "Open Anyway"

App won't start:
- Check Console app for error messages
- Ensure macOS 10.13 or later
- Try redownloading and re-extracting the DMG/ZIP

"App is damaged" message:
- Open Terminal
- Run: `xattr -cr "/Applications/You've Been Framed.app"`
- This removes quarantine attributes

**Database issues:**

- Delete the database file to reset:
  - Windows: `%APPDATA%\youve-been-framed\framing.db`
  - macOS: `~/Library/Application Support/youve-been-framed/framing.db`
- The app will create a fresh database with default materials

---

## For Developers: Building the Installers

### Prerequisites

- Node.js 22+ installed
- npm packages installed (`npm install`)
- For macOS builds: Must build on a Mac

### Build Commands

**Windows only:**
```bash
npm run package
```
Creates: NSIS installer + portable .exe

**macOS only (requires Mac):**
```bash
npm run package:mac
```
Creates: DMG installer + ZIP archive

**Both platforms:**
```bash
npm run package:all
```

**Note:** Cross-platform building (Windows → macOS or vice versa) is not fully supported due to native modules like better-sqlite3. Build on the target platform or use CI/CD (GitHub Actions).

---

## Creating a Portable Package (Alternative Method)

If you want a single executable instead of a folder, you need to run the build with elevated privileges:

1. Open PowerShell **as Administrator**
2. Navigate to the project folder:
   ```powershell
   cd D:\development\YouveBeenFramed
   ```
3. Run:
   ```powershell
   $env:CSC_IDENTITY_AUTO_DISCOVERY="false"
   npx electron-builder --win portable --x64
   ```

This will create: `release\You've Been Framed.exe` (single portable executable)

---

**Questions?** The unpacked version works perfectly for internal distribution and requires no additional setup!
