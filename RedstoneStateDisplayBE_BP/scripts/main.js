import { system, world, BlockVolume, TextPrimitive } from "@minecraft/server";
import {
	IS_TEXT,
	TRANSPARENT,
	EYE_HEIGHT,
	MAX_BLOCK_Y_ABOVE_FEET,
	BASE_INTERVAL_TICKS,
	ACTIVE_HOLD_TICKS,
	ALIGN_COOLDOWN_TICKS,
	FULL_RESCAN_TICKS,
	STALE_TICKS,
	RESCAN_MOVE_DIST2,
	MAX_LABELS,
	CREATE_RETRY_TICKS,
	OPTIONAL_TYPES,
	getRangeDistances,
} from "./config.js";
import { COMPONENTS, componentForType, isHighViewComponent } from "./components.js";
import {
	getDisplayRange,
	getEffectiveComponentMode,
	isAroundEnabled,
	subscribeChanges,
} from "./settings.js";
import { registry, stats } from "./store.js";
import "./commands.js";
import "./welcomeMessage.js";

const playerState = new Map();
const forcedRescan = new Set();
const droppedOptionalTypes = new Set();

let settingsRevision = 0;
let createBlockedUntil = -1;
let scanPhase = 0;
let activeUntil = -1;
let exactChangeTick = -1;
let alignedChangeTick = -1;
let lastAlignTick = -1e9;
let pendingChangeTick = -1;

function locationKey(loc, dimension) {
	return `${dimension.id}:${loc.x},${loc.y},${loc.z}`;
}

function locationOf(blockLoc, dimension, offset) {
	return {
		x: blockLoc.x + offset.x,
		y: blockLoc.y + offset.y,
		z: blockLoc.z + offset.z,
		dimension,
	};
}

function createLabel(blockLoc, dimension, appearance) {
	const primitive = new TextPrimitive(
		locationOf(blockLoc, dimension, appearance.offset),
		appearance.text,
	);
	primitive.scale = appearance.scale ?? 1;
	primitive.color = appearance.color;
	primitive.backgroundColorOverride = appearance.backgroundColorOverride ?? TRANSPARENT;
	primitive.useRotation = true;
	primitive.rotation = appearance.rotation;
	primitive.depthTest = true;
	primitive.lineGapHeight = appearance.lineGapHeight ?? 0;
	if (appearance.backfaceVisible !== undefined) {
		primitive.backfaceVisible = appearance.backfaceVisible;
	}
	if (appearance.textBackfaceVisible !== undefined) {
		primitive.textBackfaceVisible = appearance.textBackfaceVisible;
	}
	world.primitiveShapesManager.addText(primitive, dimension);
	return primitive;
}

function sameColor(a, b) {
	if (a === b) return true;
	if (!a || !b) return false;
	return (
		Math.abs(a.red - b.red) < 1e-6 &&
		Math.abs(a.green - b.green) < 1e-6 &&
		Math.abs(a.blue - b.blue) < 1e-6 &&
		Math.abs(a.alpha - b.alpha) < 1e-6
	);
}

function sameRotation(a, b) {
	if (a === b) return true;
	if (!a || !b) return false;
	return (
		Math.abs(a.x - b.x) < 1e-6 &&
		Math.abs(a.y - b.y) < 1e-6 &&
		Math.abs(a.z - b.z) < 1e-6
	);
}

function recreateLabel(entry, appearance) {
	const blockLoc = { x: entry.x, y: entry.y, z: entry.z };
	try {
		world.primitiveShapesManager.removeText(entry.prim);
	} catch {
		// 图元已被引擎移除时忽略
	}
	try {
		entry.prim = createLabel(blockLoc, entry.dimension, appearance);
		entry.color = appearance.color;
		entry.rotation = appearance.rotation;
		entry.scale = appearance.scale ?? entry.scale;
		entry.lineGapHeight = appearance.lineGapHeight ?? 0;
		entry.backgroundColor = appearance.backgroundColorOverride ?? TRANSPARENT;
		entry.backfaceVisible = appearance.backfaceVisible;
		entry.textBackfaceVisible = appearance.textBackfaceVisible;
		stats.recreated++;
		return true;
	} catch {
		stats.createFailed++;
		return false;
	}
}

function applyAppearance(entry, appearance) {
	let changed = false;

	if (entry.text !== appearance.text) {
		const recreate = appearance.recreateText ?? IS_TEXT;
		if (recreate) {
			if (!recreateLabel(entry, appearance)) {
				registry.delete(entry.key);
				return;
			}
		} else {
			try {
				entry.prim.setText(appearance.text);
				entry.prim.setLocation(locationOf(entry, entry.dimension, appearance.offset));
			} catch {
				// 图元失效时由后续扫描重建
			}
		}
		entry.text = appearance.text;
		entry.updates++;
		stats.textUpdates++;
		changed = true;
	}

	if (!sameColor(entry.color, appearance.color)) {
		entry.prim.color = appearance.color;
		entry.color = appearance.color;
		changed = true;
	}

	const wantRotation = appearance.rotation;
	if (wantRotation && !sameRotation(entry.rotation, wantRotation)) {
		try {
			entry.prim.rotation = wantRotation;
		} catch {
			// 失效图元留待重建
		}
		entry.rotation = wantRotation;
		changed = true;
	}

	const wantScale = appearance.scale ?? entry.scale;
	if (entry.scale !== wantScale) {
		try {
			entry.prim.scale = wantScale;
		} catch {
			// 失效图元留待重建
		}
		entry.scale = wantScale;
		changed = true;
	}

	const wantLineGap = appearance.lineGapHeight ?? 0;
	if (entry.lineGapHeight !== wantLineGap) {
		try {
			entry.prim.lineGapHeight = wantLineGap;
		} catch {
			// 失效图元留待重建
		}
		entry.lineGapHeight = wantLineGap;
		changed = true;
	}

	const wantBackground = appearance.backgroundColorOverride ?? TRANSPARENT;
	if (!sameColor(entry.backgroundColor, wantBackground)) {
		entry.prim.backgroundColorOverride = wantBackground;
		entry.backgroundColor = wantBackground;
		changed = true;
	}

	if (
		appearance.backfaceVisible !== undefined &&
		entry.backfaceVisible !== appearance.backfaceVisible
	) {
		entry.prim.backfaceVisible = appearance.backfaceVisible;
		entry.backfaceVisible = appearance.backfaceVisible;
		changed = true;
	}
	if (
		appearance.textBackfaceVisible !== undefined &&
		entry.textBackfaceVisible !== appearance.textBackfaceVisible
	) {
		entry.prim.textBackfaceVisible = appearance.textBackfaceVisible;
		entry.textBackfaceVisible = appearance.textBackfaceVisible;
		changed = true;
	}

	const want = locationOf(entry, entry.dimension, appearance.offset);
	let loc;
	try {
		loc = entry.prim.location;
	} catch {
		loc = undefined;
	}
	if (loc) {
		const drift =
			Math.abs(loc.x - want.x) + Math.abs(loc.y - want.y) + Math.abs(loc.z - want.z);
		if (drift > 1e-4) {
			try {
				entry.prim.setLocation(want);
				stats.locationHeal++;
			} catch {
				// 版本不支持 setLocation 时保持原样
			}
		}
	}

	if (changed) pendingChangeTick = system.currentTick;
}

function removeEntry(entry) {
	try {
		world.primitiveShapesManager.removeText(entry.prim);
	} catch {
		// 已被引擎移除时忽略
	}
	registry.delete(entry.key);
	if (registry.size < MAX_LABELS) createBlockedUntil = -1;
}

function removeEntriesForComponent(componentId) {
	for (const entry of [...registry.values()]) {
		if (entry.componentId === componentId) removeEntry(entry);
	}
}

function pruneOutOfRange() {
	const players = world.getAllPlayers().filter((player) => isAroundEnabled(player.id));
	if (players.length === 0) {
		for (const entry of [...registry.values()]) removeEntry(entry);
		return;
	}
	const level = getDisplayRange();
	const base = getRangeDistances(level);
	const wire = getRangeDistances(level, getEffectiveComponentMode("redstone_wire"));
	for (const entry of [...registry.values()]) {
		const component = componentForType(entry.typeId);
		if (!component || getEffectiveComponentMode(component.id) === "disable") {
			removeEntry(entry);
			continue;
		}
		const isWire = component.id === "redstone_wire";
		const horizontal = isWire ? wire.horizontal : base.horizontal;
		const vertical = isWire ? wire.vertical : base.vertical;
		let keep = false;
		for (const player of players) {
			if (player.dimension.id !== entry.dimension.id) continue;
			const loc = player.location;
			const headY = loc.y + EYE_HEIGHT;
			const minY = Math.floor(headY - vertical);
			const maxY = isHighViewComponent(component.id)
				? Math.floor(headY + base.vertical)
				: Math.floor(loc.y + MAX_BLOCK_Y_ABOVE_FEET);
			if (entry.y < minY || entry.y > maxY) continue;
			if (Math.abs(entry.x - Math.floor(loc.x)) > horizontal) continue;
			if (Math.abs(entry.z - Math.floor(loc.z)) > horizontal) continue;
			keep = true;
			break;
		}
		if (!keep) removeEntry(entry);
	}
}

function upsert(blockLoc, dimension, block, now) {
	const key = locationKey(blockLoc, dimension);
	const component = componentForType(block.typeId);
	const existing = registry.get(key);
	if (!component) {
		if (existing) removeEntry(existing);
		return;
	}
	const mode = getEffectiveComponentMode(component.id);
	if (mode === "disable") {
		if (existing) removeEntry(existing);
		return;
	}
	const appearance = component.appearance(block, { loc: blockLoc, dimension }, mode);
	if (!appearance) {
		if (existing) removeEntry(existing);
		return;
	}

	let entry = existing;
	if (!entry) {
		if (registry.size >= MAX_LABELS) {
			stats.budgetFull++;
			return;
		}
		if (now < createBlockedUntil) return;
		let prim;
		try {
			prim = createLabel(blockLoc, dimension, appearance);
		} catch {
			stats.createFailed++;
			createBlockedUntil = now + CREATE_RETRY_TICKS;
			return;
		}
		entry = {
			key,
			x: blockLoc.x,
			y: blockLoc.y,
			z: blockLoc.z,
			dimension,
			prim,
			text: appearance.text,
			color: appearance.color,
			rotation: appearance.rotation,
			scale: appearance.scale ?? 1,
			lineGapHeight: appearance.lineGapHeight ?? 0,
			backgroundColor: appearance.backgroundColorOverride ?? TRANSPARENT,
			backfaceVisible: appearance.backfaceVisible,
			textBackfaceVisible: appearance.textBackfaceVisible,
			typeId: block.typeId,
			componentId: component.id,
			updates: 0,
			lastSeenTick: now,
		};
		registry.set(key, entry);
		pendingChangeTick = now;
	}

	entry.lastSeenTick = now;
	entry.typeId = block.typeId;
	entry.componentId = component.id;
	applyAppearance(entry, appearance);
}

function reapStale(now) {
	for (const entry of registry.values()) {
		if (now - entry.lastSeenTick > STALE_TICKS) removeEntry(entry);
	}
}

function buildScanTypes() {
	const wire = [];
	const other = [];
	const high = [];
	for (const component of COMPONENTS) {
		if (getEffectiveComponentMode(component.id) === "disable") continue;
		const types = component.types.filter((typeId) => !droppedOptionalTypes.has(typeId));
		if (component.id === "redstone_wire") {
			wire.push(...types);
			continue;
		}
		other.push(...types);
		if (isHighViewComponent(component.id)) high.push(...types);
	}
	return { wire, other, high };
}

function scanVolume(dimension, volume, includeTypes, onBlock) {
	if (includeTypes.length === 0) return true;
	let types = includeTypes;
	for (let attempt = 0; attempt < 2; attempt++) {
		let iterator;
		try {
			iterator = dimension
				.getBlocks(volume, { includeTypes: types }, true)
				.getBlockLocationIterator();
		} catch (error) {
			if (error?.name === "UnloadedChunksError") return false;
			const kept = types.filter((typeId) => !OPTIONAL_TYPES.includes(typeId));
			if (kept.length === types.length) throw error;
			for (const typeId of types) {
				if (OPTIONAL_TYPES.includes(typeId)) droppedOptionalTypes.add(typeId);
			}
			types = kept;
			continue;
		}
		for (const blockLoc of iterator) onBlock(blockLoc);
		return true;
	}
	return true;
}

function fullScan(player, dimension, now) {
	const loc = player.location;
	const fx = Math.floor(loc.x);
	const fz = Math.floor(loc.z);
	const feetY = loc.y;
	const headY = feetY + EYE_HEIGHT;
	const level = getDisplayRange();
	const base = getRangeDistances(level);
	const wire = getRangeDistances(level, getEffectiveComponentMode("redstone_wire"));
	const types = buildScanTypes();
	const minY = Math.floor(headY - base.vertical);
	const maxYOrdinary = Math.floor(feetY + MAX_BLOCK_Y_ABOVE_FEET);
	const maxYHigh = Math.floor(headY + base.vertical);
	const t0 = Date.now();

	const onBlock = (blockLoc) => {
		stats.scanned++;
		const block = dimension.getBlock(blockLoc);
		if (!block) return;
		stats.matched++;
		upsert(blockLoc, dimension, block, now);
	};

	if (types.wire.length > 0) {
		const wireMinY = Math.floor(headY - wire.vertical);
		const wireVolume = new BlockVolume(
			{ x: fx - wire.horizontal, y: wireMinY, z: fz - wire.horizontal },
			{ x: fx + wire.horizontal, y: maxYOrdinary, z: fz + wire.horizontal },
		);
		if (!scanVolume(dimension, wireVolume, types.wire, onBlock)) return false;
	}

	if (types.other.length > 0 && minY <= maxYOrdinary) {
		const volume = new BlockVolume(
			{ x: fx - base.horizontal, y: minY, z: fz - base.horizontal },
			{ x: fx + base.horizontal, y: maxYOrdinary, z: fz + base.horizontal },
		);
		if (!scanVolume(dimension, volume, types.other, onBlock)) return false;
	}

	if (types.high.length > 0 && maxYHigh > maxYOrdinary) {
		const volume = new BlockVolume(
			{ x: fx - base.horizontal, y: maxYOrdinary + 1, z: fz - base.horizontal },
			{ x: fx + base.horizontal, y: maxYHigh, z: fz + base.horizontal },
		);
		if (!scanVolume(dimension, volume, types.high, onBlock)) return false;
	}

	stats.lastScanTick = now;
	stats.lastScanMs = Date.now() - t0;
	return true;
}

function incremental(player, dimension, now) {
	const loc = player.location;
	const fx = Math.floor(loc.x);
	const fz = Math.floor(loc.z);
	const headY = loc.y + EYE_HEIGHT;
	const level = getDisplayRange();
	const base = getRangeDistances(level);
	const wire = getRangeDistances(level, getEffectiveComponentMode("redstone_wire"));
	const minY = Math.floor(headY - base.vertical);
	const maxYOrdinary = Math.floor(loc.y + MAX_BLOCK_Y_ABOVE_FEET);
	const maxYHigh = Math.floor(headY + base.vertical);
	const wireMinY = Math.floor(headY - wire.vertical);
	const dimId = dimension.id;

	for (const entry of registry.values()) {
		if (entry.dimension.id !== dimId) continue;
		const component = componentForType(entry.typeId);
		if (!component) {
			removeEntry(entry);
			continue;
		}
		if (getEffectiveComponentMode(component.id) === "disable") {
			removeEntry(entry);
			continue;
		}
		const isWire = component.id === "redstone_wire";
		const horizontal = isWire ? wire.horizontal : base.horizontal;
		const entryMinY = isWire ? wireMinY : minY;
		const entryMaxY = isHighViewComponent(component.id) ? maxYHigh : maxYOrdinary;
		if (entry.y < entryMinY || entry.y > entryMaxY) continue;
		if (Math.abs(entry.x - fx) > horizontal) continue;
		if (Math.abs(entry.z - fz) > horizontal) continue;

		const block = dimension.getBlock({ x: entry.x, y: entry.y, z: entry.z });
		if (!block) {
			removeEntry(entry);
			continue;
		}
		const current = componentForType(block.typeId);
		if (!current) {
			removeEntry(entry);
			continue;
		}
		const mode = getEffectiveComponentMode(current.id);
		if (mode === "disable") {
			removeEntry(entry);
			continue;
		}
		const appearance = current.appearance(block, { loc: entry, dimension }, mode);
		if (!appearance) {
			removeEntry(entry);
			continue;
		}
		entry.lastSeenTick = now;
		entry.typeId = block.typeId;
		entry.componentId = current.id;
		applyAppearance(entry, appearance);
	}
}

function servicePlayer(player, now) {
	if (!isAroundEnabled(player.id)) return;
	const loc = player.location;
	const dimension = player.dimension;
	let state = playerState.get(player.id);
	if (!state) {
		state = { lastPos: null, lastFullTick: -1e9, dimId: "", revision: -1 };
		playerState.set(player.id, state);
	}

	let moved2 = Infinity;
	if (state.lastPos) {
		const dx = loc.x - state.lastPos.x;
		const dy = loc.y - state.lastPos.y;
		const dz = loc.z - state.lastPos.z;
		moved2 = dx * dx + dy * dy + dz * dz;
	}

	const needFull =
		state.dimId !== dimension.id ||
		moved2 > RESCAN_MOVE_DIST2 ||
		now - state.lastFullTick >= FULL_RESCAN_TICKS ||
		forcedRescan.has(player.id) ||
		state.revision !== settingsRevision;

	if (needFull) {
		if (fullScan(player, dimension, now)) {
			state.lastPos = { x: loc.x, y: loc.y, z: loc.z };
			state.lastFullTick = now;
			state.dimId = dimension.id;
			state.revision = settingsRevision;
			forcedRescan.delete(player.id);
		}
	} else {
		incremental(player, dimension, now);
	}
}

function scanStep(active) {
	const now = system.currentTick;
	for (const player of world.getAllPlayers()) servicePlayer(player, now);
	reapStale(now);

	if (pendingChangeTick === now) {
		if (active) exactChangeTick = now;
		activeUntil = now + ACTIVE_HOLD_TICKS;
	}
	maybeAlignPhase(now, active);
}

function maybeAlignPhase(now, active) {
	if (active) return;
	if (BASE_INTERVAL_TICKS <= 1) return;
	if (exactChangeTick < 0 || exactChangeTick === alignedChangeTick) return;
	if (now - lastAlignTick < ALIGN_COOLDOWN_TICKS) return;
	scanPhase = exactChangeTick % BASE_INTERVAL_TICKS;
	alignedChangeTick = exactChangeTick;
	lastAlignTick = now;
}

function forceFullScanAll() {
	settingsRevision++;
	activeUntil = system.currentTick + ACTIVE_HOLD_TICKS;
}

function handleSettingsChange(change) {
	if (change.type === "component") {
		removeEntriesForComponent(change.componentId);
		if (change.componentId === "tripwire_hook") removeEntriesForComponent("tripwire");
		if (change.mode !== "disable") forceFullScanAll();
		return;
	}
	if (change.type === "display_range") {
		pruneOutOfRange();
		forceFullScanAll();
		return;
	}
	if (change.type === "around_player") {
		if (change.enabled) {
			forcedRescan.add(change.playerId);
			activeUntil = system.currentTick + ACTIVE_HOLD_TICKS;
		} else {
			forcedRescan.delete(change.playerId);
			playerState.delete(change.playerId);
		}
	}
}

subscribeChanges(handleSettingsChange);

system.runInterval(() => {
	const now = system.currentTick;
	const active = now < activeUntil;
	if (!active && now % BASE_INTERVAL_TICKS !== scanPhase) return;
	system.run(() => scanStep(active));
}, 1);

world.afterEvents.playerLeave.subscribe((event) => {
	playerState.delete(event.playerId);
	forcedRescan.delete(event.playerId);
});

try {
	world.afterEvents.playerPlaceBlock.subscribe((event) => {
		const component = event.block ? componentForType(event.block.typeId) : null;
		if (component && getEffectiveComponentMode(component.id) !== "disable") {
			forcedRescan.add(event.player.id);
		}
	});
} catch {
	// 事件不可用时退化为周期对账
}

try {
	world.beforeEvents.chatSend.subscribe((event) => {
		const message = event.message;
		if (typeof message !== "string") return;
		const trimmed = message.trimStart();
		if (!trimmed.startsWith("/")) return;
		if (/(setblock|fill|clone|structure)/i.test(trimmed)) {
			forcedRescan.add(event.sender.id);
		}
	});
} catch {
	// 事件不可用时退化为周期对账
}
