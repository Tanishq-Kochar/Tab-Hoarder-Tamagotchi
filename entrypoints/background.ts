import {
  ALARM_NAME,
  clearCryoVault,
  ensureHealthAlarm,
  loadPetState,
  purgeStaleTabs,
  reviveVaultTab,
  runHealthTick,
  savePetState,
  syncTabsAndBadge,
  zapDuplicateTabs,
} from '../utils/petEngine';

export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(() => {
    void (async () => {
      const state = await loadPetState();
      await savePetState(state);
      await ensureHealthAlarm();
      await syncTabsAndBadge();
    })();
  });

  chrome.runtime.onStartup.addListener(() => {
    void (async () => {
      await ensureHealthAlarm();
      await syncTabsAndBadge();
    })();
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
      void runHealthTick();
    }
  });

  chrome.tabs.onCreated.addListener((tab) => {
    void syncTabsAndBadge({ touchedTabId: tab.id });
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    void syncTabsAndBadge({ removedTabId: tabId });
  });

  chrome.tabs.onActivated.addListener((activeInfo) => {
    void syncTabsAndBadge({ touchedTabId: activeInfo.tabId });
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.url) {
      void syncTabsAndBadge({ touchedTabId: tabId });
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    if (message.type === 'PURGE_STALE_TABS') {
      void purgeStaleTabs()
        .then((result) => sendResponse({ ok: true, result }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'REVIVE_VAULT_TAB') {
      void reviveVaultTab({
        id: typeof message.id === 'string' ? message.id : undefined,
        url: typeof message.url === 'string' ? message.url : undefined,
      })
        .then((result) => sendResponse({ ok: true, result }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'ZAP_DUPLICATES') {
      void zapDuplicateTabs()
        .then((result) => sendResponse({ ok: true, result }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'CLEAR_VAULT') {
      void clearCryoVault()
        .then((state) => sendResponse({ ok: true, state }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'SYNC_NOW') {
      void syncTabsAndBadge()
        .then(({ state }) => sendResponse({ ok: true, state }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }

    return false;
  });
});
