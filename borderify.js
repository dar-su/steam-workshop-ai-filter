

function getSlopID(href) {
	try {
		const urll = new URL(href, location.origin);
	return /\/sharedfiles\/filedetails/.test(urll.pathname) 
		? urll.searchParams.get("id") 
		: null;
	} catch {
		return null;
	}
}

function warningPanel(reason) {
	if (document.getElementById("slop-panel")) return;

	const sidebar = document.querySelector(".sidebar");
	if (!sidebar) return;

	const panel = document.createElement("div")
	panel.id = "slop-panel"
	panel.className = "panel"
	panel.textContent = "AI CONTENT:"

	if (reason) {
		const reasonn = document.createElement("div");
		reasonn.textContent = reason;

		panel.appendChild(reasonn);
	}

	sidebar.prepend(panel);
}

function findCard(link) {
	const oldstyle = link.closest(".workshopItem, .collectionItem");
	if (oldstyle) return [oldstyle, 0]; // old steam ui

	const newstyle = link.closest(`${".Panel"}:has(> ${'[class*="aspectratio"]'})`);
	if (newstyle) return [newstyle, 1]; // new steam ui hack

	return [link, 1]
}

function scanPage(items) {
	const slopID = getSlopID(location.href);
	
	if (slopID && slopID in items) { // we're on slop page, no need to highlight anything
		warningPanel(items[slopID]);
		return;
	}

	for (const link of document.querySelectorAll("a[href]")) {
		const id = getSlopID(link.href);
		if (!id || !(id in items)) continue;

		const [target, newstyle] = findCard(link);

		if (!target.classList.contains("slop-border")) {
			target.classList.add("slop-border");
			if (newstyle == 1) target.classList.add("slop-newfade");
		}
	}
}

const api = globalThis.browser ?? chrome;

api.runtime.sendMessage("getSlops").then((items) => {
	if (!items) return;

	scanPage(items);

	new MutationObserver(() => scanPage(items)).observe(document.body, { childList: true, subtree: true });
});