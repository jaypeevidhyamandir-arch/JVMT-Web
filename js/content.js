/* Asks for the content saved by the admin panel as early as possible.
   If there is none yet, the page uses js/config.js. */
const LIVE_CONTENT = location.protocol === "file:" ? null : (async () => {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 5000);
  try {
    const res = await fetch("data/content.json", { cache: "no-cache", signal: stop.signal });
    return res.ok ? (await res.json()).data || null : null;
  } catch { return null; }
  finally { clearTimeout(timer); }
})();
