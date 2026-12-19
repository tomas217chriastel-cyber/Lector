# Lector desktop

Lector in its own window, run the same way as Multiflow: from the project folder on your PC,
with no browser and no internet needed. A small server inside the app serves the built
files on `127.0.0.1:5318` (this PC only). Closing the window keeps Lector in the tray.

## Set it up (Windows, once)

1. Install Node.js 20 or newer from https://nodejs.org.
2. Get the project folder, for example on the desktop:
   ```bash
   git clone https://github.com/tomas217chriastel-cyber/Lector "%USERPROFILE%\Desktop\Lector"
   ```
3. Double-click **Setup Lector.cmd** in that folder. It installs what is needed, builds the app,
   puts a **Lector** shortcut with its icon on the desktop and opens Lector.

After that, open Lector from the desktop shortcut or **Lector.vbs**.

## Tray menu

- **Open Lector**, **Reload**
- **Update**: pulls the newest version from GitHub, rebuilds and reloads (from the project folder).
- **Start with Windows**: starts hidden in the tray when you sign in.
- **Quit**

## Your data

Progress and files are kept in the app on this PC. The desktop app has its own storage, separate
from the website. To bring your progress over, open Settings → Sync on the website and choose
**Download backup**, then load that file in the same place in the desktop app.

## Installer (optional)

GitHub Actions still builds an installer (**Releases**). It serves its own built-in copy the same
way and updates itself from Releases.

## Desktop shortcut

- The installer always puts a **Lector** shortcut with the Lector icon on the desktop and in the Start menu.
- Without installing anything: in the web version on Windows, open the menu (gear) and choose
  **Desktop shortcut**. Run the downloaded file once and a Lector icon appears on the desktop; it opens the
  site in its own Edge or Chrome window. If Windows warns, choose *More info*, then *Run anyway*.

## Build it yourself

```bash
cd desktop
npm install
npm run web     # builds the web app and copies it into desktop/app
npm start       # run it
npm run dist    # make an installer in desktop/dist
```

The Claude mentor works when `VITE_CLAUDE_API` points to the Worker in `server/`
(set it before `npm run web`). Progress is saved on the computer.
