let recorder;
let audioChunks = [];

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
	console.log("offscreen received message:", message);
	if (message.action === "start-recording" && message.streamId) {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: {
					mandatory: {
						chromeMediaSource: "tab",
						chromeMediaSourceId: message.streamId,
					},
				},
			});
			console.log("Got stream, starting recorder");
			recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
			audioChunks = [];
			recorder.ondataavailable = (event) => {
				if (event.data.size > 0) audioChunks.push(event.data);
			};
			recorder.onstop = () => {
				const blob = new Blob(audioChunks, { type: "audio/webm" });
				const url = URL.createObjectURL(blob);
				console.log("Sending download message with URL:", url);
				chrome.runtime.sendMessage({ action: "download", url });
			};
			recorder.start();
			console.log("Recording started...");
		} catch (err) {
			console.log("Could not get tab audio stream", err);
		}
	}

	if (message.action === "stop-recording" && recorder) {
		recorder.stop();
		console.log("Recording stopped.");
	}
});
