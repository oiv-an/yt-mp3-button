# YT MP3: one-click YouTube → MP3 button for Chrome

A tiny Chrome extension that adds a **⬇ MP3** button to every YouTube video page, next to the Subscribe / bell buttons.
One click downloads the audio in the best available quality, converts it to MP3 (VBR ~V0, ~220–260 kbps), embeds the cover art and tags, and saves it to a local folder (`~/Downloads/YoutubeToMp3` by default).

The heavy lifting is done locally by [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [ffmpeg](https://ffmpeg.org/). Nothing goes through third-party servers, and there are no ads or accounts.

The button shows live progress: `🔎 …` → `⬇ 47%` (with a progress bar) → `🎵 MP3…` → `🏷 …` → `✅ Готово`. When the button says `✅ Готово`, click it to reveal the file in Finder. Hover over the button to see the file path or the error text.

## Why it exists

My mom sends me a track she likes about once a day, and I send her back the MP3. My old downloader extension broke, so I wrote my own in an evening. It is ~300 lines of code, and you can fork it and adapt it (video, other formats, other sites supported by yt-dlp).

## How it works

```
YouTube page ── content.js (button) ──► background.js ──► Native Messaging ──► host/ytmp3_host.py ──► yt-dlp + ffmpeg ──► ~/Downloads/YoutubeToMp3
```

Browsers do not allow extensions to run programs directly. [Native Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging) is the official bridge: `install.sh` registers a small Python script that only the extension with a fixed ID may talk to.

## Install (macOS / Linux)

1. Install the dependencies:
   - macOS: `brew install python yt-dlp ffmpeg`
   - Linux (Debian/Ubuntu): `sudo apt install python3 ffmpeg && python3 -m pip install -U --user yt-dlp`
2. Clone the repository and run the installer:
   ```sh
   git clone https://github.com/oiv-an/yt-mp3-button.git
   cd yt-mp3-button
   ./install.sh                     # or: ./install.sh ~/Music/FromYouTube
   ```
   The installer finds `yt-dlp` and `ffmpeg`, then registers the host for Chrome, Chromium, Brave, Edge, Vivaldi and Arc (whichever are installed).
3. Open `chrome://extensions` and turn on **Developer mode**. Click **Load unpacked** and select the `extension` folder.
4. Refresh any YouTube tab. The **⬇ MP3** button appears after the bell icon.

> Do not move the folder after installing. If you do, run `./install.sh` again.

Windows is not supported out of the box (it needs a registry key instead of a JSON file). PRs are welcome.

## Customize

| What                                                     | Where                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Output folder                                            | `./install.sh /path/to/folder`                                         |
| Format / quality (e.g. video `-f bv*+ba`, `m4a`, `opus`) | `cmd` list in [`host/ytmp3_host.py`](host/ytmp3_host.py)               |
| File name template                                       | `-o "%(title)s.%(ext)s"` in [`host/ytmp3_host.py`](host/ytmp3_host.py) |
| Button position / labels                                 | [`extension/content.js`](extension/content.js)                         |
| Button look                                              | [`extension/content.css`](extension/content.css)                       |

After you edit the code, click ⟳ on the extension in `chrome://extensions` and refresh the YouTube tab.

If you change the `key` in `extension/manifest.json`, the extension ID changes. In that case, update `EXT_ID` in `install.sh` and run it again.

## Troubleshooting

- **The button turns purple (❌):** hover over it to see the error. Details are in `host/host.log`.
- **"Native host has exited" / "Specified native messaging host not found":** run `./install.sh` again and fully restart the browser.
- **YouTube changed something and downloads fail:** update yt-dlp (`brew upgrade yt-dlp` or `python3 -m pip install -U yt-dlp`). The extension itself rarely needs changes.

## Uninstall

`./uninstall.sh`, then remove the extension in `chrome://extensions`.

## Legal

This is a personal tool. Download only content you have the right to download, and respect YouTube's Terms of Service and copyright law in your country.

## License

[MIT](LICENSE) © 2026 Ivan Olyansky
