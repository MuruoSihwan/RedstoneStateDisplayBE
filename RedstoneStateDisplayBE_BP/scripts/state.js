import {
	DIRECTION_ORDER,
	TRIPWIRE_CONNECTION_BITS,
	TRIPWIRE_HOOK_DIRECTION_BY_NUM,
	TRIPWIRE_HOOK_FACING_NEEDED,
	TRIPWIRE_HOOK_TYPES,
	TRIPWIRE_TYPES,
	LEVER_DIRECTION_BY_NUM,
	LEVER_FALLBACK_DIRECTION,
	LEVER_ORIENTATIONS,
	HOPPER_DIRECTION_ORDER,
	HOPPER_FACING_BY_NUM,
	HOPPER_FALLBACK_DIRECTION,
} from "./config.js";

export function readState(block, name) {
	const names = name.startsWith("minecraft:")
		? [name, name.slice(10)]
		: [name, `minecraft:${name}`];
	for (const n of names) {
		try {
			const v = block.permutation.getState(n);
			if (v !== undefined) return v;
		} catch {
			// 状态名不存在时试下一种写法
		}
	}
	return undefined;
}

export function readNumber(block, name) {
	const v = readState(block, name);
	if (typeof v === "number") return v;
	if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) {
		return Number(v);
	}
	return undefined;
}

export function readBool(block, name) {
	const v = readState(block, name);
	if (typeof v === "boolean") return v;
	if (typeof v === "number") return v !== 0;
	if (typeof v === "string") {
		const s = v.toLowerCase();
		if (s === "true") return true;
		if (s === "false") return false;
	}
	return undefined;
}

export function readDirection(block) {
	const dir = readState(block, "minecraft:cardinal_direction");
	if (typeof dir === "string" && DIRECTION_ORDER.includes(dir)) return dir;
	if (typeof dir === "number") {
		const order = ["south", "west", "north", "east"];
		if (dir >= 0 && dir < order.length) return order[dir];
	}
	return "south";
}

export function readPower(block) {
	const signal = readNumber(block, "redstone_signal");
	if (signal !== undefined) return signal;
	try {
		return block.getRedstonePower() ?? 0;
	} catch {
		return 0;
	}
}

export function leverDirectionOf(value) {
	if (typeof value === "string" && LEVER_ORIENTATIONS[value]) return value;
	if (typeof value === "number" && Number.isInteger(value)) {
		return LEVER_DIRECTION_BY_NUM[value] ?? LEVER_FALLBACK_DIRECTION;
	}
	return LEVER_FALLBACK_DIRECTION;
}

export function hopperDirectionOf(value) {
	if (typeof value === "string" && HOPPER_DIRECTION_ORDER.includes(value)) return value;
	const n = typeof value === "number" ? value : Number(value);
	return HOPPER_FACING_BY_NUM[n] ?? HOPPER_FALLBACK_DIRECTION;
}

export function tripwireHookDirectionOf(value) {
	if (typeof value === "string") {
		const s = value.toLowerCase().replace(/^minecraft:/, "");
		if (s === "north" || s === "south" || s === "east" || s === "west") return s;
	}
	const n = typeof value === "number" ? value : Number(value);
	return TRIPWIRE_HOOK_DIRECTION_BY_NUM[n] ?? null;
}

const NEIGHBORS = [
	{ name: "north", dx: 0, dz: -1 },
	{ name: "east", dx: 1, dz: 0 },
	{ name: "south", dx: 0, dz: 1 },
	{ name: "west", dx: -1, dz: 0 },
];

export function readTripwireConnectionMask(blockLoc, dimension) {
	let mask = 0;
	for (const n of NEIGHBORS) {
		let neighbor;
		try {
			neighbor = dimension.getBlock({
				x: blockLoc.x + n.dx,
				y: blockLoc.y,
				z: blockLoc.z + n.dz,
			});
		} catch {
			continue;
		}
		if (!neighbor) continue;
		if (TRIPWIRE_TYPES.includes(neighbor.typeId)) {
			mask |= TRIPWIRE_CONNECTION_BITS[n.name];
			continue;
		}
		if (TRIPWIRE_HOOK_TYPES.includes(neighbor.typeId)) {
			const facing = tripwireHookDirectionOf(readState(neighbor, "direction"));
			if (facing === TRIPWIRE_HOOK_FACING_NEEDED[n.name]) {
				mask |= TRIPWIRE_CONNECTION_BITS[n.name];
			}
		}
	}
	return mask;
}
