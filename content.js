let seenThisVisit = new Set();

function getVideoId(url) {
  try {
    const urlObj = new URL(url, window.location.origin);
    return urlObj.searchParams.get('v');
  } catch (e) {
    return null;
  }
}

async function processVideos() {
  if (window.location.pathname !== '/') return;

  const videoElements = document.querySelectorAll('ytd-rich-item-renderer');
  
  chrome.storage.local.get(['videoCounts'], (result) => {
    let videoCounts = result.videoCounts || {};
    let updated = false;

    videoElements.forEach(el => {
      // Selettore aggiornato con le nuove classi di YouTube
      const titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle, a#video-title-link, a#video-title');
      if (!titleLink) return;

      const videoId = getVideoId(titleLink.href);
      if (!videoId) return;

      if (!seenThisVisit.has(videoId)) {
        seenThisVisit.add(videoId);
        videoCounts[videoId] = (videoCounts[videoId] || 0) + 1;
        updated = true;
        console.log(`[Youtube Cleaner] Visto: "${titleLink.textContent.trim()}" (Totale: ${videoCounts[videoId]} volte)`);
      }
    });

    if (updated) {
      chrome.storage.local.set({ videoCounts });
    }
  });
}

const observer = new MutationObserver((mutations) => {
  let shouldProcess = false;
  for (let mutation of mutations) {
    if (mutation.addedNodes.length > 0) {
      shouldProcess = true;
      break;
    }
  }
  if (shouldProcess) {
    processVideos();
  }
});

function startObserving() {
  const container = document.querySelector('ytd-rich-grid-renderer') || document.body;
  if (container) {
    observer.observe(container, { childList: true, subtree: true });
    processVideos();
  } else {
    setTimeout(startObserving, 1000);
  }
}

startObserving();

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function cleanUp() {
  if (window.location.pathname !== '/') {
    alert("La pulizia funziona solo nella homepage.");
    return;
  }

  const result = await chrome.storage.local.get(['videoCounts']);
  const videoCounts = result.videoCounts || {};

  const videoElements = Array.from(document.querySelectorAll('ytd-rich-item-renderer'));
  let removedCount = 0;
  
  for (const el of videoElements) {
    const titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle, a#video-title-link, a#video-title');
    if (!titleLink) continue;

    const videoId = getVideoId(titleLink.href);
    if (!videoId) continue;

    if (videoCounts[videoId] >= 2) {
      // Selettore dei tre puntini aggiornato all'HTML che hai fornito
      const menuButton = el.querySelector('.ytLockupMetadataViewModelMenuButton button, #menu yt-icon-button, button[aria-label="Altre azioni"]');
      if (menuButton) {
        el.scrollIntoView({ behavior: 'auto', block: 'center' });
        await sleep(50);

        menuButton.click();
        await sleep(150); // Attende l'apertura del popup (molto più veloce)

        // Cerca la scritta tra gli elementi del popup
        const menuItems = document.querySelectorAll('ytd-popup-container yt-formatted-string, ytd-popup-container span, ytd-popup-container .yt-core-attributed-string');
        let clicked = false;
        for (const item of menuItems) {
          const text = item.textContent.toLowerCase().trim();
          if (text === 'non mi interessa' || text === 'not interested') {
            // Clicca sull'elemento o sul genitore cliccabile
            const clickable = item.closest('ytd-menu-service-item-renderer, tp-yt-paper-item, [role="menuitem"]') || item;
            clickable.click();
            clicked = true;
            removedCount++;
            console.log(`[Youtube Cleaner] Rimosso: ${titleLink.textContent.trim()}`);
            break;
          }
        }
        
        if (clicked) {
          await sleep(250); // Pausa ridotta dopo il click
        } else {
          // Chiudi il menu se non trovato
          document.body.click();
          await sleep(50);
        }
      }
    }
  }
  
  if (removedCount > 0) {
    alert(`Pulizia completata! ${removedCount} video rimossi.`);
  } else {
    alert("Nessun video rimosso. Nessuno di quelli attuali ha superato il limite (2+ visualizzazioni). Ricarica la pagina e riprova!");
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "clean_up") {
    cleanUp();
  }
});
