// Injects a "Скачать MP3" button with a progress bar next to the YouTube Subscribe button.
(() => {
  const BTN_ID = "ivol-ytmp3-btn";
  const states = {}; // videoId -> { label, cls, pct, path, title }
  const IDLE = { label: "⬇ MP3", cls: "", pct: 0 };

  function videoId() {
    const u = new URL(location.href);
    if (u.pathname === "/watch") return u.searchParams.get("v");
    const m = u.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  // Returns [element, position]: end of the owner row (after Sponsor / Subscribe / bell).
  function anchor() {
    const owner = document.querySelector("ytd-watch-metadata #owner");
    if (owner) return [owner, "beforeend"];
    const title = document.querySelector("ytd-watch-metadata #title");
    if (title) return [title, "afterend"];
    return [null, null];
  }

  function build() {
    const btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.innerHTML =
      '<span class="ivol-bar"></span><span class="ivol-label"></span>';
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      start(btn.dataset.vid);
    });
    return btn;
  }

  function render(btn, id) {
    const s = states[id] || IDLE;
    btn.className = "ivol-ytmp3 " + s.cls;
    btn.dataset.vid = id;
    btn.title = s.title || "Скачать MP3 в ~/Downloads/YoutubeToMp3";
    btn.querySelector(".ivol-label").textContent = s.label;
    btn.querySelector(".ivol-bar").style.width = (s.pct || 0) + "%";
  }

  function setState(id, patch) {
    states[id] = Object.assign({}, states[id] || IDLE, patch);
    const btn = document.getElementById(BTN_ID);
    if (btn && btn.dataset.vid === id) render(btn, id);
  }

  // Overall progress: info 0-5%, download 5-85%, convert 85-95%, tags 95-99%.
  function start(id) {
    const s = states[id];
    if (s && s.cls.includes("busy")) return;
    if (s && s.cls === "done" && s.path) {
      chrome.runtime
        .connect({ name: "ytmp3" })
        .postMessage({ action: "reveal", path: s.path });
      return;
    }
    setState(id, { label: "⏳ …", cls: "busy", pct: 2, title: "" });
    const port = chrome.runtime.connect({ name: "ytmp3" });
    port.onMessage.addListener((m) => {
      if (m.type === "progress") {
        const p = Math.floor(m.percent);
        setState(id, {
          label: `⬇ ${p}%`,
          cls: "busy",
          pct: 5 + p * 0.8,
        });
      } else if (m.type === "status") {
        if (m.stage === "info")
          setState(id, { label: "🔎 …", cls: "busy", pct: 4 });
        else if (m.stage === "convert")
          setState(id, {
            label: "🎵 MP3…",
            cls: "busy pulse",
            pct: 90,
          });
        else if (m.stage === "tags")
          setState(id, { label: "🏷 …", cls: "busy", pct: 97 });
      } else if (m.type === "done") {
        setState(id, {
          label: "✅ Готово",
          cls: "done",
          pct: 100,
          path: m.path,
          title: m.path,
        });
        port.disconnect();
      } else if (m.type === "error") {
        setState(id, {
          label: "❌ Ещё раз",
          cls: "err",
          pct: 0,
          title: m.text,
        });
        console.warn("[ytmp3]", m.text);
        port.disconnect();
      }
    });
    port.postMessage({ action: "download", videoId: id });
  }

  function ensure() {
    const id = videoId();
    let btn = document.getElementById(BTN_ID);
    if (!id) {
      if (btn) btn.remove();
      return;
    }
    const [a, pos] = anchor();
    if (!a) return;
    if (!btn) btn = build();
    const placed =
      pos === "afterend"
        ? btn.previousElementSibling === a
        : btn.parentElement === a;
    if (!placed) a.insertAdjacentElement(pos, btn);
    if (btn.dataset.vid !== id) render(btn, id);
  }

  document.addEventListener("yt-navigate-finish", ensure);
  setInterval(ensure, 1000);
  ensure();
})();
