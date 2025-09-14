( () => {
    if (window.hasRun) {
        return;
    }
    window.hasRun = true;

    function fetchAds(stickyAdTemplateUrl, middleAdTemplateUrl) {
        // Object Structure
        // { ads: [
        //     {"markup": "base64 encoded string", size: "widthxheight", "type": "enum middle/sticky"},
        //     ...
        //]}
        updateStatus("started");

        fetch("https://storage.cloud.kargo.com/ad/campaign/rm/test/interview-creatives.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }
                console.log("Fetch success.");
                updateStatus("processing");
                return response.json();
            })
            .then((jsonResp) => {

                // TODO: Can probably elevate this into the popup/controls to make it customizable
                const middleAdSpacing = 2;  // Incremement by 2 because 1 is skipped article content, and 1 is the last inserted Ad
                const middleAdStartIdx = 1; // Starting article node, skip 0 to be between article content
                let middleAdsIdx = middleAdStartIdx; // Allows us to loop in the case we receive more ads then can be allocated on first pass

                jsonResp.ads.forEach( (rawAd) => {
                    // Are we guaranteed that we will have all these fields in the objecT?
                    let decodedMarkup = window.atob(rawAd.markup);
                    let adWidth = rawAd.size.split("x")[0];
                    let adHeight = rawAd.size.split("x")[1];
                    let adType = rawAd.type;
                    let newAd = {
                        markup: decodedMarkup,
                        width: adWidth,
                        height: adHeight,
                        type: adType
                    }

                    let id = generateUniqueId();
                    console.log("Processed Ad: " + JSON.stringify(newAd));

                    if (adType === "sticky") {
                        //TODO: This doesn't handle multiple sticky ads well/at all
                        // should ensure there aren't other ads doing this, one example site definitely does

                        generateStickyAdFromTemplate(stickyAdTemplateUrl, id, decodedMarkup, adWidth, adHeight)
                        .then( (newAd) => {
                            document.body.appendChild(newAd);
                        });
                        
                    } else if (adType === "middle") {

                        generateMiddleAdFromTemplate(middleAdTemplateUrl, decodedMarkup, adWidth, adHeight)
                        .then( (newAd) => {
                            let articleElement = document.body.querySelector("article");

                            // To handle the cookieandkate case where the article element doesn't immediately contain article content
                            // For a more generic tool a more reliable solve would be needed
                            if (articleElement.children.length === 1) {
                                articleElement = articleElement.children[0];
                            }

                            articleElement.insertBefore(newAd, articleElement.children[middleAdsIdx]);

                            middleAdsIdx += middleAdSpacing;

                            if (middleAdsIdx > articleElement.children.length) {
                                middleAdsIdx = middleAdStartIdx;
                                middleAdSpacing += 1;
                            }
                            
                        });
                    }

                } );

                updateStatus("complete")

            }).catch( (error) => {
                updateStatus("error1");
                console.log("Error fetching Ads: " + error.toString());
            })
    }

    function generateUniqueId() {
        return Date.now();
    }

    async function generateStickyAdFromTemplate(templateUrl, uid, markup, width, height) {
        const html = await (await fetch(templateUrl)).text();
        const tpl = document.createElement("template");
        tpl.innerHTML = html.trim();

        let root = tpl.content.cloneNode(true);
        let container = root.querySelector(".stickyAdContainer");
        container.id = uid;

        // Pioritizes correct scaling vs absolute size provided
        const vv = window.visualViewport; // (excludes URL bar)
        const vw = vv ? vv.width : window.innerWidth;
        const vh = vv ? vv.height : window.innerHeight;

        // This causes issues when width is smaller as height is retained and floats to the top as result
        // Need to also ensure reverse doesn't happen in mobile landscape for example.
        if  (Math.min(width, vw) === vw) {
            container.style.width =  Math.min(width, vw) + 'px';
        } else if (Math.min(height, vh) === vh) {
            container.style.height = Math.min(height, vh) + 'px';
        } else {
            container.style.width =  width + 'px';
            container.style.height = height + 'px';
        }

        // container.style.width =  width + "px";
        // container.style.height = height + "px";
        container.querySelector("div").innerHTML = markup;
        console.log(JSON.stringify(container.querySelector(".stickyAdCloseButton")));
        container.querySelector(".stickyAdCloseButton").addEventListener("click", (e) => {
            console.log(uid);
            console.log(document.getElementById(uid.toString()));
            document.getElementById(uid.toString()).parentNode.remove();
        });

        return root;
    }

    async function generateMiddleAdFromTemplate(templateUrl, markup, width, height) {
        const html = await (await fetch(templateUrl)).text();
        const tpl = document.createElement("template");
        tpl.innerHTML = html.trim();

        let root = tpl.content.cloneNode(true);
        let container = root.querySelector(".middleAdContainer");
        container.style.width =  width + "px";
        container.style.height = height + "px";
        container.innerHTML = markup;

        return root;
    }

    function updateStatus(status) {
        // uninitialized, started, processing, complete, reset
        // Ready for ad injection, Retreiving ads from API, Ads received successfully, preparing to insert, Ads inserted successfully, Ads removed
        console.log("Updating Status: " + status);
        let statusObj = { status: status, message: "" };
        switch (status) {
            case "uninitialized":
                statusObj.message = "Ready for ad injection."
                break;
            case "started":
                statusObj.message = "Retreiving ads from API."
                break;
            case "processing":
                statusObj.message = "Ads received successfully, preparing."
                break;
            case "complete":
                statusObj.message = "Ads successfully injected."
                break;
            case "reset":
                statusObj.message = "Injected ads removed."
                break;
            case "error1":
                statusObj.message = "API call for ads failed."
                break;
            default:
                statusObj.message = "Unknown extension state."
        }

        browser.runtime.sendMessage({ type: "ads_status", data: statusObj});
    }

    function removeAds() {
        document.body.querySelectorAll(".stickyAdTemplate").forEach( (ad) => {
            console.log("removing sticky");
            ad.remove();
        });
        document.body.querySelectorAll(".middleAdTemplate").forEach( (ad) => {
            console.log("removing middle");
            ad.remove();
        });
    }

    browser.runtime.onMessage.addListener((message) => {
        if (message.command === "showAds") {
            console.log("Show Ads clicked.")

            fetchAds(message.stickyTemplateUrl, message.middleTemplateUrl);
            // fetch then decode then generate then iterate and insert
        } else if (message.command === "reset") {
            // remove injected ads
            removeAds();
            updateStatus("reset");
        }
    });
})();