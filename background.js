let recorder;
let audioChunks = [];

async function ensureOffscreenDocument() {
	const offscreenUrl = chrome.runtime.getURL("offscreen.html");
	const existing = await chrome.offscreen.hasDocument();
	if (!existing) {
		await chrome.offscreen.createDocument({
			url: offscreenUrl,
			reasons: ["USER_MEDIA"],
			justification: "Capture tab audio for recording.",
		});
	}
}

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
	if (
		message.action === "start-recording" ||
		message.action === "stop-recording"
	) {
		await ensureOffscreenDocument();
		chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
			const tab = tabs[0];
			if (!tab) {
				console.error("No active tab found.");
				return;
			}
			chrome.tabCapture.getMediaStreamId(
				{ consumerTabId: tab.id },
				(streamId) => {
					chrome.runtime.sendMessage({
						action: message.action,
						streamId: streamId,
					}); // Forward to offscreen
				}
			);
		});
	}

	if (message.action === "download" && message.url) {
		console.log("background rceived download message:", message.url);
		chrome.downloads.download({
			url: message.url,
			filename: "tab-audio.webm",
			saveAs: true,
		});
	}
});
