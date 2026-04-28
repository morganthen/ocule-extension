const OCULE_URL = import.meta.env.DEV
  ? "http://localhost:5174/"
  : "https://ocule.app/";

type InboxPayload = { text: string; source: string; ts: number };

async function openOculeWith(text: string, source = "ocule-extension") {
  const tab = await chrome.tabs.create({ url: OCULE_URL, active: true });
  if (!tab.id) throw new Error("tab creation returned no id");

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    injectImmediately: true,
    world: "MAIN",
    func: (payload: InboxPayload) => {
      try {
        localStorage.setItem("rsvp.inbox", JSON.stringify(payload));
      } catch {
        // private mode or quota exceeded — Oculé will land on its paste view
      }
    },
    args: [{ text, source, ts: Date.now() }],
  });
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "OPEN" || typeof msg.text !== "string") return;
  openOculeWith(msg.text, msg.source).catch((err) => {
    console.error("[ocule-ext] handoff failed:", err);
  });
  sendResponse({ ok: true });
  return true;
});
