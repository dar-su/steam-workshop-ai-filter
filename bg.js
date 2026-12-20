const LIST_URL = "https://raw.githubusercontent.com/dar-su/steam-workshop-ai-filter/refs/heads/main/list.json";

const CACHE_TTL = 60 * 60 * 1000; // hour
const api = globalThis.browser ?? chrome;

const getSlopList = async () => {
	const { slops, lastUpdate } = await api.storage.local.get(["slops", "lastUpd"]);

	if (slops && Date.now() - lastUpdate < CACHE_TTL) return slops;

	try {
		const res = await fetch(LIST_URL, { cache: "no-store" });

		if (!res.ok) throw new Error(res.status);

		const parsed = JSON.parse(await res.text());

		if (!parsed.constructor == Object) throw new Error("invalid json");

		await api.storage.local.set({ slops: parsed, lastUpdate: Date.now() });

		return parsed;
	} catch {
		return slops || {};
	}
}

api.runtime.onMessage.addListener((message, sender, sendResponse) => {
	if (message == "getSlops") {
		getSlopList().then(sendResponse);

		return true;
	}
});