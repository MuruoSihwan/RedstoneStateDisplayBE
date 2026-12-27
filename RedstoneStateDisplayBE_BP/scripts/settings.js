import { world } from "@minecraft/server";
import {
	DEFAULT_DISPLAY_RANGE,
	RANGE_LEVELS,
	SETTINGS_KEYS,
	IS_TEXT,
} from "./config.js";
import {
	COMPONENT_BY_ID,
	COMMAND_COMPONENTS,
	getAllowedModes,
	getDefaultMode,
	isModeAllowed,
} from "./components.js";

const state = {
	displayRange: DEFAULT_DISPLAY_RANGE,
	components: {},
	around: new Map(),
};

const listeners = new Set();
let loaded = false;

function readJson(key, fallback) {
	try {
		const raw = world.getDynamicProperty(key);
		if (typeof raw !== "string") return fallback;
		const value = JSON.parse(raw);
		return value ?? fallback;
	} catch {
		return fallback;
	}
}

function writeJson(key, value) {
	try {
		world.setDynamicProperty(key, JSON.stringify(value));
	} catch {
		// 持久化失败时保留内存状态
	}
}

function loadDisplayRange() {
	try {
		const raw = world.getDynamicProperty(SETTINGS_KEYS.displayRange);
		if (typeof raw === "string" && RANGE_LEVELS[raw]) {
			state.displayRange = raw;
			return;
		}
	} catch {
		// 读取失败时用默认值
	}
	state.displayRange = DEFAULT_DISPLAY_RANGE;
}

function loadComponents() {
	const stored = readJson(SETTINGS_KEYS.components, {});
	for (const component of COMMAND_COMPONENTS) {
		const saved = stored[component.id];
		if (saved === "disable" || (typeof saved === "string" && isModeAllowed(component.id, saved))) {
			state.components[component.id] = saved;
		} else {
			state.components[component.id] = getDefaultMode(component.id);
		}
	}
}

function loadAround() {
	const stored = readJson(SETTINGS_KEYS.aroundPlayers, {});
	if (stored && typeof stored === "object") {
		for (const [playerId, enabled] of Object.entries(stored)) {
			if (enabled === false) state.around.set(playerId, false);
		}
	}
}

function ensureLoaded() {
	if (loaded) return;
	loadDisplayRange();
	loadComponents();
	loadAround();
	loaded = true;
}

try {
	world.afterEvents.worldLoad.subscribe(() => ensureLoaded());
} catch {
	// 事件不可用时保持惰性加载
}

function emit(change) {
	for (const listener of listeners) {
		try {
			listener(change);
		} catch {
			// 单个监听器失败不影响其他监听器
		}
	}
}

export function subscribeChanges(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function getDisplayRange() {
	ensureLoaded();
	return state.displayRange;
}

export function setDisplayRange(level) {
	ensureLoaded();
	if (!RANGE_LEVELS[level]) return false;
	if (state.displayRange === level) return true;
	state.displayRange = level;
	try {
		world.setDynamicProperty(SETTINGS_KEYS.displayRange, level);
	} catch {
		// 持久化失败时保留内存状态
	}
	emit({ type: "display_range", level });
	return true;
}

export function getComponentMode(componentId) {
	ensureLoaded();
	if (state.components[componentId] !== undefined) return state.components[componentId];
	return getDefaultMode(componentId);
}

export function getEffectiveComponentMode(componentId) {
	ensureLoaded();
	if (componentId === "tripwire") {
		if (IS_TEXT) return "disable";
		return getComponentMode("tripwire_hook") === "disable" ? "disable" : "default";
	}
	return getComponentMode(componentId);
}

export function isComponentEnabled(componentId) {
	ensureLoaded();
	return getEffectiveComponentMode(componentId) !== "disable";
}

export function setComponentMode(componentId, mode) {
	ensureLoaded();
	const component = COMPONENT_BY_ID.get(componentId);
	if (!component || component.commandable === false) return false;
	if (mode !== "disable" && !isModeAllowed(componentId, mode)) return false;
	const oldMode = getComponentMode(componentId);
	if (oldMode === mode) return true;
	state.components[componentId] = mode;
	writeJson(SETTINGS_KEYS.components, state.components);
	emit({ type: "component", componentId, mode, oldMode });
	return true;
}

export function getAllowedActions(componentId) {
	return getAllowedModes(componentId);
}

export function getAllComponentModes() {
	ensureLoaded();
	const out = {};
	for (const component of COMMAND_COMPONENTS) out[component.id] = getComponentMode(component.id);
	return out;
}

export function isAroundEnabled(playerId) {
	ensureLoaded();
	return state.around.get(playerId) !== false;
}

export function setAroundEnabled(playerId, enabled) {
	ensureLoaded();
	const old = isAroundEnabled(playerId);
	if (old === enabled) return true;
	if (enabled) state.around.delete(playerId);
	else state.around.set(playerId, false);
	const serialized = {};
	for (const [id, value] of state.around) {
		if (value === false) serialized[id] = false;
	}
	writeJson(SETTINGS_KEYS.aroundPlayers, serialized);
	emit({ type: "around_player", playerId, enabled });
	return true;
}
