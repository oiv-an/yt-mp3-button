// Relays requests from content script to the native yt-dlp host.
const HOST = "pro.ivol.ytmp3";

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "ytmp3") return;
  let native = null;

  port.onMessage.addListener((msg) => {
    if (!native) {
      native = chrome.runtime.connectNative(HOST);
      native.onMessage.addListener((m) => {
        try {
          port.postMessage(m);
        } catch (e) {
          /* tab closed */
        }
      });
      native.onDisconnect.addListener(() => {
        const err = chrome.runtime.lastError;
        if (err) {
          try {
            port.postMessage({
              type: "error",
              text: "Native host: " + err.message,
            });
          } catch (e) {}
        }
        native = null;
      });
    }
    native.postMessage(msg);
  });

  // Keep the download running even if the tab navigates away: do not kill native on port disconnect.
});
