import {
  ALARM_NAME,
  FOCUS_ALARM_NAME,
  autoZapWebDuplicatesIfEnabled,
  clearCryoVault,
  completeFocusSession,
  deleteWorkspace,
  ensureHealthAlarm,
  freezeCurrentWorkspace,
  groupTabsByDomain,
  loadPetState,
  purgeStaleTabs,
  restoreWorkspace,
  reviveVaultTab,
  runHealthTick,
  savePetState,
  syncTabsAndBadge,
  zapDuplicateTabs,
} from '../utils/petEngine';

/**
 * Executes an async background task and logs any rejection without crashing the service worker.
 */
function safeRun(context: string, task: () => Promise<unknown>): void {
  void task().catch((err) => {
    console.warn(`[Tab-Hoarder Tamagotchi] ${context} failed:`, err);
  });
}

/**
 * MV3 background service worker entrypoint. Registers all Chrome lifecycle,
 * alarm, tab, and runtime message listeners synchronously at startup.
 */
export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(() => {
    safeRun('onInstalled', async () => {
      const state = await loadPetState();
      await savePetState(state);
      await ensureHealthAlarm();
      await syncTabsAndBadge();
    });
  });

  chrome.runtime.onStartup.addListener(() => {
    safeRun('onStartup', async () => {
      await ensureHealthAlarm();
      await syncTabsAndBadge();
    });
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm?.name === ALARM_NAME) {
      safeRun('onAlarm:pet-health-tick', () => runHealthTick());
    } else if (alarm?.name === FOCUS_ALARM_NAME) {
      safeRun('onAlarm:pet-focus-complete', () => completeFocusSession());
    }
  });

  chrome.tabs.onCreated.addListener((tab) => {
    safeRun('tabs.onCreated', () => syncTabsAndBadge({ touchedTabId: tab?.id }));
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    safeRun('tabs.onRemoved', () => syncTabsAndBadge({ removedTabId: tabId }));
  });

  chrome.tabs.onActivated.addListener((activeInfo) => {
    safeRun('tabs.onActivated', () => syncTabsAndBadge({ touchedTabId: activeInfo?.tabId }));
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo?.url) {
      safeRun('tabs.onUpdated', () => syncTabsAndBadge({ touchedTabId: tabId }));
    }
    if (changeInfo?.status === 'complete') {
      safeRun('tabs.onUpdated:autoZap', () => autoZapWebDuplicatesIfEnabled());
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    const respondSafely = (payload: unknown) => {
      try {
        sendResponse(payload);
      } catch {
        // Sender tab/popup may have closed before response arrived
      }
    };

    if (message.type === 'PURGE_STALE_TABS') {
      void purgeStaleTabs()
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'REVIVE_VAULT_TAB') {
      void reviveVaultTab({
        id: typeof message.id === 'string' ? message.id : undefined,
        url: typeof message.url === 'string' ? message.url : undefined,
      })
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'ZAP_DUPLICATES') {
      void zapDuplicateTabs()
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'GROUP_TABS_BY_DOMAIN') {
      void groupTabsByDomain()
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'CLEAR_VAULT') {
      void clearCryoVault()
        .then((state) => respondSafely({ ok: true, state }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'FREEZE_WORKSPACE') {
      void freezeCurrentWorkspace(
        typeof message.name === 'string' ? message.name : undefined,
        typeof message.closeTabs === 'boolean' ? message.closeTabs : true,
      )
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'RESTORE_WORKSPACE') {
      void restoreWorkspace(typeof message.id === 'string' ? message.id : '')
        .then((result) => respondSafely({ ok: true, result }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'DELETE_WORKSPACE') {
      void deleteWorkspace(typeof message.id === 'string' ? message.id : '')
        .then((state) => respondSafely({ ok: true, state }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    if (message.type === 'SYNC_NOW') {
      void syncTabsAndBadge()
        .then(({ state }) => respondSafely({ ok: true, state }))
        .catch((err) => respondSafely({ ok: false, error: String(err) }));
      return true;
    }

    return false;
  });
});
