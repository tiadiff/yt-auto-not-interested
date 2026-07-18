# YouTube Not Interested Extension

A Chromium-based browser extension (Google Chrome, Opera GX, Edge, Brave, etc.) that automatically hides YouTube videos you've already seen on your homepage.

## How It Works

YouTube's homepage often suggests the same videos repeatedly. This extension keeps track of the videos displayed on your homepage. If a video appears more than once across different page loads, you can click the "Clean Homepage" button in the extension popup to automatically click the "Not interested" option for all repeated videos.

## Features

- **Automatic Counting**: Silently keeps track of the video IDs you encounter on the YouTube homepage.
- **One-Click Cleanup**: Automatically scrolls, opens the video menu, and clicks "Not interested" for videos you've seen 2 or more times.
- **Privacy First**: All data is stored locally in your browser (`chrome.storage.local`). No data is sent to external servers.

## Installation

### For Chrome / Opera GX / Edge / Brave

1. Download or clone this repository.
2. Open your browser and navigate to the extensions page:
   - **Chrome / Brave**: `chrome://extensions/`
   - **Opera GX**: `opera://extensions/`
   - **Edge**: `edge://extensions/`
3. Enable **Developer mode** in the top right corner.
4. Click on **Load unpacked**.
5. Select the folder containing this extension's files.
6. The extension is now installed!

## Usage

1. Go to the YouTube homepage.
2. Browse as usual. The extension will remember the videos you see.
3. Once you reload the page or revisit YouTube later, click the extension icon and press **Clean Homepage** (Pulisci Homepage).
4. Watch the extension automatically remove repeated videos for you!

## License

This project is open-source and free to use.
