function listenForClicks() {
    document.addEventListener("click", (e) => {
        console.log(e.target.id);

        async function sendMessage(tabs) {
            console.log("Sending message: " + e.target.id);

            if (e.target.id === "showAdsBtn") {
                const stickyTemplateUrl = browser.runtime.getURL("templates/stickyAdTemplate.html");
                const middleTemplateUrl = browser.runtime.getURL("templates/middleAdTemplate.html");

                browser.tabs.sendMessage(tabs[0].id, {
                    command: "showAds",
                    stickyTemplateUrl: stickyTemplateUrl,
                    middleTemplateUrl: middleTemplateUrl
                });
            } else if (e.target.id === "resetBtn") {
                browser.tabs.sendMessage(tabs[0].id, {
                    command: "reset"
                })
            }
        }

        if (e.target.tagName !== "BUTTON" || !e.target.closest("#popup-content")) {
            console.log("tagName: " + e.target.tagName)
            // Ignore when click is not on a button within <div id="popup-content">.
            return;
        }

        browser.tabs.query({ active: true, currentWindow: true }).then(sendMessage);
    });
}

async function listenForStatusChanges() {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    const key = "ads_status:" + tab.id;

    browser.storage.onChanged.addListener( (changes, area) => {
        if (area === "local" && changes[key]) {
            let statusMsgElem = document.getElementById("statusMessage");
            let spinnerElem = document.getElementsByClassName("spinner")[0];

            const curStatus = changes[key].newValue?.statusObj.status;

            statusMsgElem.textContent = changes[key].newValue?.statusObj.message;
            statusMsgElem.className = curStatus;

            if (curStatus === "started" || curStatus === "processing") {
                spinnerElem.classList.remove("hidden");
            } else {
                spinnerElem.classList.add("hidden");
            }
        }
    });
}

function reportExecuteScriptError(error) {
    document.querySelector("#popup-content").classList.add("hidden");
    document.querySelector("#statusContainer").classList.add("hidden");
    document.querySelector("#error-content").classList.remove("hidden");
    console.error(`Failed to execute beastify content script: ${error.message}`);
}

browser.tabs
  .executeScript({ file: "/content_scripts/showads.js" })
  .then(listenForStatusChanges)
  .then(listenForClicks)
  .catch(reportExecuteScriptError);