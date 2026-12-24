// Icono o Alt+Q: va a la pantalla si ya está abierta; si no, la abre.
chrome.action.onClicked.addListener(async () => {
  const [open] = await chrome.runtime.getContexts({ contextTypes: ['TAB'] });
  if (!open) return chrome.tabs.create({ url: 'app.html' });
  await chrome.tabs.update(open.tabId, { active: true });
  await chrome.windows.update(open.windowId, { focused: true });
});
