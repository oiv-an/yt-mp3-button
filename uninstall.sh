#!/bin/sh
# Removes the native messaging host registration from all Chromium-based browsers.
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ "$(uname)" = "Darwin" ]; then BASE="$HOME/Library/Application Support"; else BASE="${XDG_CONFIG_HOME:-$HOME/.config}"; fi
find "$BASE" -maxdepth 4 -path "*NativeMessagingHosts/pro.ivol.ytmp3.json" -print -delete 2>/dev/null
rm -f "$DIR/host/run.sh" "$DIR/host/host.log"
echo "Done. Remove the extension in chrome://extensions. Downloaded MP3 files are kept."
