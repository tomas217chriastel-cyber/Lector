# Lector desktop

The same app as the web version, in its own window (Electron).

## How updates work

- **Content and features** – the window loads the live web version from GitHub Pages
  (https://tomas217chriastel-cyber.github.io/Lector/), so every change to the app shows up the next
  time you open it. Without internet it opens the copy built into the program.
- **The program itself** – when the desktop part changes, GitHub Actions publishes a new
  release; the installed app downloads it in the background and installs it when you quit
  (Windows and Linux; macOS needs a signed build for that, so reinstall there).

## Download

Ready-made builds for Windows, macOS and Linux are made by GitHub Actions
(workflow **Desktop app**). Open the repository's **Actions** tab, pick the latest
run of *Desktop app* and download the file for your system from **Artifacts**,
or take it from **Releases** when a version tag (`v1.0.0`) was pushed.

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
