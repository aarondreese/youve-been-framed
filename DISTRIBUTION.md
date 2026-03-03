# Distribution Guide: You've Been Framed

## For Your Colleague (No Development Tools Required)

Your application has been successfully packaged and is ready to distribute!

### Location of Distributable Files

The complete application is in:

```
D:\development\YouveBeenFramed\release\win-unpacked\
```

### How to Distribute

**Option 1: Share the Folder (Recommended for Local Network)**

1. Copy the entire `release\win-unpacked\` folder
2. Send it to your colleague (via network share, USB drive, or zip it first)
3. Your colleague can run `You've Been Framed.exe` directly from any location

**Option 2: Create a ZIP File**

1. Right-click the `release\win-unpacked\` folder
2. Select "Send to" > "Compressed (zipped) folder"
3. Share the ZIP file with your colleague
4. They extract it and run `You've Been Framed.exe`

### For Your Colleague - Installation Instructions

**No installation required!** Simply:

1. Extract or copy the "win-unpacked" folder to any location on your PC
   - Recommended: `C:\Program Files\YouveBeenFramed\` or `C:\YouveBeenFramed\`

2. Double-click `You've Been Framed.exe` to launch the application

3. **Create a Desktop Shortcut (Optional):**
   - Right-click `You've Been Framed.exe`
   - Select "Create shortcut"
   - Drag the shortcut to your Desktop

### System Requirements

- **Operating System:** Windows 10 or Windows 11
- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** ~300MB for the application
- **No other software required** - all dependencies are included

### Important Notes

- **Database Location:** The application stores its database in:

  ```
  %APPDATA%\youve-been-framed\framing.db
  ```

  (Usually: `C:\Users\[Username]\AppData\Roaming\youve-been-framed\`)

- **Data is Separate:** Each user will have their own database. If you want to share data:
  - Close the application
  - Copy the database file from one PC to another
  - Place it in the same location on the other PC

### Firewall / Antivirus

- The app may be blocked by Windows Defender or antivirus software because it's not digitally signed
- If blocked, you'll need to create an exception or "Allow" it to run
- This is normal for unsigned applications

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

**"Windows protected your PC" message:**

- Click "More info"
- Click "Run anyway"

**App won't start:**

- Make sure all files in the folder are present
- Try running as Administrator (right-click > Run as administrator)

**Database issues:**

- Delete the database file to reset: `%APPDATA%\youve-been-framed\framing.db`
- The app will create a fresh database with default materials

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
