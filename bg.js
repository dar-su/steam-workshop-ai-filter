const LIST_URL = "https://gist.githubusercontent.com/dar-su/aafef589cd613b84d6c6dc88885e8cd7/raw/12318f08a770d9dfee5868b23af56d138e405fd7/gistfile1.txt";

const CACHE_TTL = 60 * 60 * 1000; // hour
const api = globalThis.browser ?? chrome;

const getSlopList = async () => {
	const { slops, lastUpdate } = await api.storage.local.get(["slops", "lastUpd"]);

	if (slops && Date.now() - lastUpdate < CACHE_TTL) return slops;

	try {
		const res = await fetch(LIST_URL, { cache: "no-store" });

		if (!res.ok) throw new Error(res.status);

		const parsed = JSON.parse(await res.text());

		if (!Array.isArray(parsed)) throw new Error("unexpected shape");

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