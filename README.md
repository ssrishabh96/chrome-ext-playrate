# PlayRate — Universal Speed Controller

Control playback speed on **any** video or audio element across the web. Works on YouTube, Netflix, Spotify Web Player, podcasts, Udemy, Coursera, and every site with HTML5 media.

## Features

- **Universal control** — works on every HTML5 `<video>` and `<audio>` element, including dynamically loaded ones
- **Per-site memory** — saves your preferred speed for each website automatically
- **Keyboard shortcuts** — `S` (slower), `D` (faster), `R` (reset) when not in a text field
- **Chrome command shortcuts** — `Alt+,` / `Alt+.` / `Alt+/` for system-wide speed control
- **Speed range** — 0.25× to 16× in 0.25× increments
- **Visual feedback** — on-screen badge shows current speed when changed
- **Quick presets** — one-click access to 0.5×, 0.75×, 1×, 1.25×, 1.5×, 1.75×, 2×, 3×
- **Dark UI** — clean, modern popup that matches dark browser themes
- **Zero permissions abuse** — only `storage` and `activeTab`, no background tracking

## Installation

1. Download and unzip
2. Open `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** → select the `playrate` folder
5. Pin the extension to your toolbar

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `D` | Speed up by 0.25× |
| `S` | Slow down by 0.25× |
| `R` | Reset to 1× |
| `Alt+.` | Speed up (works globally) |
| `Alt+,` | Slow down (works globally) |
| `Alt+/` | Reset (works globally) |

## How It Works

PlayRate injects a lightweight content script that:
1. Finds all `<video>` and `<audio>` elements on the page
2. Applies your saved speed preference for that site
3. Watches for new media elements via MutationObserver
4. Shows a transient badge overlay when speed changes

No data leaves your browser. No API calls. No tracking.

## License

MIT
