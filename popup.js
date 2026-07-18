document.getElementById('cleanBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab.url.includes("youtube.com")) {
    chrome.tabs.sendMessage(tab.id, { action: "clean_up" });
  } else {
    alert("Questa estensione funziona solo su YouTube.");
  }
});
