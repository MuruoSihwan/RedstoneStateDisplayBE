export const registry = new Map();

export const stats = {
	scanned: 0,
	matched: 0,
	budgetFull: 0,
	createFailed: 0,
	recreated: 0,
	textUpdates: 0,
	locationHeal: 0,
	lastScanTick: -1,
	lastScanMs: 0,
};
