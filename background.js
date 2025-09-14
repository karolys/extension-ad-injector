let memStorage = new Map();

browser.runtime.onMessage.addListener(async (msg, sender) => {
    if (msg?.type !== "ads_status" || !sender.tab) return;

    const tabId = sender.tab.id;
    //memStorage.set(tabId, { statusObj: msg.statusObj, last_updated: Date.now() } );
    await browser.storage.local.set({
        ["ads_status:" + tabId]: { statusObj: msg.data, last_updated: Date.now() }
    });
});