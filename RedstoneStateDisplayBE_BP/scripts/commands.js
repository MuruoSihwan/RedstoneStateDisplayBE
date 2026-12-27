import {
	system,
	world,
	CustomCommandParamType,
	CustomCommandStatus,
	CommandPermissionLevel,
	CustomCommandSource,
	PlayerPermissionLevel,
} from "@minecraft/server";
import { IS_TEXT, MODE, RANGE_LEVELS, WIRE_RANGE_FACTOR, getRangeDistances } from "./config.js";
import {
	COMMAND_COMPONENTS,
	COMPONENT_BY_ID,
	getAllowedModes,
	isModeAllowed,
} from "./components.js";
import {
	getDisplayRange,
	setDisplayRange,
	getComponentMode,
	getEffectiveComponentMode,
	setComponentMode,
	isAroundEnabled,
	setAroundEnabled,
} from "./settings.js";

const COMPONENT_ENUM = "rssd:component";
const ACTION_ENUM = "rssd:action";
const RANGE_ENUM = "rssd:range";
const ONOFF_ENUM = "rssd:onoff";
const NOTICE_PREFIX = "§7[§cRSSD§7]";

const GLYPH_ACTIONS = ["default", "only_power", "edge", "disable", "query"];
const TEXT_ACTIONS = [
	"compatible", "compatible_only_power", "compatible_edge",
	"small", "large", "background", "disable", "query",
];
const COMPONENT_ENUM_VALUES = COMMAND_COMPONENTS.map((component) => component.id);
const ACTION_ENUM_VALUES = IS_TEXT ? TEXT_ACTIONS : GLYPH_ACTIONS;
const RANGE_ENUM_VALUES = ["near", "medium", "far", "query"];
const ONOFF_ENUM_VALUES = ["on", "off"];

const MODE_LABELS = {
	default: "默认",
	compatible: "兼容",
	only_power: "仅激活",
	compatible_only_power: "兼容·仅激活",
	edge: "仅边缘",
	compatible_edge: "兼容·仅边缘",
	small: "小字号（2px）",
	large: "大字号（4px）",
	background: "原版适用",
};

function ok(message) {
	return message === undefined
		? { status: CustomCommandStatus.Success }
		: { status: CustomCommandStatus.Success, message };
}

function fail(message) {
	return { status: CustomCommandStatus.Failure, message };
}

function actorName(origin) {
	const source = origin?.sourceEntity;
	if (source && source.typeId === "minecraft:player") return source.name;
	if (origin?.sourceType === CustomCommandSource.Block) return "命令方块";
	if (origin?.sourceType === CustomCommandSource.Server) return "服务器";
	return "未知来源";
}

function sendNoticeToAll(message) {
	for (const player of world.getAllPlayers()) {
		try {
			player.sendMessage(message);
		} catch {
			// 单个玩家发送失败不影响其他人
		}
	}
}

function sendNoticeToPlayers(recipients, message) {
	const sent = new Set();
	for (const player of recipients) {
		if (!player || sent.has(player.id)) continue;
		sent.add(player.id);
		try {
			player.sendMessage(message);
		} catch {
			// 单个玩家发送失败不影响其他人
		}
	}
}

function componentNotice(origin, componentId, mode) {
	const actor = actorName(origin);
	if (mode === "disable") {
		return `${NOTICE_PREFIX} §e${actor}§f 将 §e${componentId}§f 设为 §c禁用`;
	}
	return `${NOTICE_PREFIX} §e${actor}§f 将 §e${componentId}§f 设为 §a${mode}§7（${describeMode(componentId, mode)}）`;
}

function rangeNotice(origin, level) {
	const distances = getRangeDistances(level);
	return `${NOTICE_PREFIX} §e${actorName(origin)}§f 将显示范围设为 §a${level}§7（水平 ${distances.horizontal} / 垂直 ${distances.vertical}）`;
}

function aroundNotice(origin, targets, enable) {
	const names = targets.map((target) => target.name).join("、");
	return `${NOTICE_PREFIX} §e${actorName(origin)}§f 将 §e${names}§f 的周围扫描 §a${enable ? "开启" : "关闭"}`;
}

function describeMode(componentId, mode) {
	if (mode === "disable") return "已禁用";
	if (componentId === "redstone_wire") {
		if (mode === "default") return "默认";
		if (mode === "background") return "原版适用";
		if (mode === "small") return "小字号（2px）";
		if (mode === "large") return "大字号（4px）";
	}
	return MODE_LABELS[mode] ?? mode;
}

function isAdmin(player) {
	try {
		if (
			typeof player.commandPermissionLevel === "number" &&
			CommandPermissionLevel &&
			player.commandPermissionLevel >= CommandPermissionLevel.Admin
		) {
			return true;
		}
	} catch {
		// 读取失败时继续尝试 playerPermissionLevel
	}
	try {
		if (
			typeof player.playerPermissionLevel === "number" &&
			PlayerPermissionLevel &&
			player.playerPermissionLevel >= PlayerPermissionLevel.Operator
		) {
			return true;
		}
	} catch {
		// 判定失败按非管理员处理
	}
	return false;
}

function canMutate(origin) {
	const source = origin?.sourceEntity;
	if (source && source.typeId === "minecraft:player") return isAdmin(source);
	const sourceType = origin?.sourceType;
	return sourceType === CustomCommandSource.Block
		|| sourceType === CustomCommandSource.Server;
}

function queryComponent(componentId) {
	const mode = getComponentMode(componentId);
	const available = [...getAllowedModes(componentId), "disable", "query"];
	if (mode === "disable") {
		return `${componentId}: §c已禁用（disable）§r\n可用动作：${available.join(" / ")}`;
	}
	let line = `${componentId}: ${describeMode(componentId, mode)}（${mode}）`;
	if (componentId === "tripwire_hook") {
		const wire = getEffectiveComponentMode("tripwire");
		line += `；绊线：${wire === "disable" ? "不显示" : "随绊线钩显示"}`;
	}
	if (componentId === "redstone_wire") {
		line += `；范围系数 ${WIRE_RANGE_FACTOR[mode] ?? 1}`;
	}
	return `${line}\n可用动作：${available.join(" / ")}`;
}

function helpText() {
	const level = getDisplayRange();
	const distances = getRangeDistances(level);
	const lines = [
		"§7[§cRSSD§7] §f使用帮助",
		`当前模式：§e${MODE.name}`,
		`显示范围：${level}（水平 ${distances.horizontal} / 垂直 ${distances.vertical}）`,
		"§7指令：",
		"§f/rssd:help",
		`§f/rssd:display_range <${RANGE_ENUM_VALUES.join("|")}> §7（query 所有玩家可用；设置需管理员）`,
		`§f/rssd:around_player <目标玩家> <${ONOFF_ENUM_VALUES.join("|")}> §7（on 需管理员；非管理员仅可对自己执行 off）`,
		"§f/rssd:components <元件> <动作> §7（query 所有玩家可用；其他动作需管理员）",
		"§7元件当前状态与可用动作（当前模式）：",
	];
	for (const component of COMMAND_COMPONENTS) {
		const mode = getComponentMode(component.id);
		const actions = [...getAllowedModes(component.id), "disable", "query"];
		lines.push(
			`§f- ${component.id}：当前 ${mode === "disable" ? "§c" : "§a"}${mode}§7（${describeMode(component.id, mode)}）§7 · 可用：${actions.join(" / ")}`,
		);
	}
	return lines.join("\n");
}

function handleHelp(origin) {
	const source = origin?.sourceEntity;
	if (!source || source.typeId !== "minecraft:player") {
		return fail("该指令只能由玩家执行");
	}
	return ok(helpText());
}

function handleComponents(origin, componentId, action) {
	const component = COMPONENT_BY_ID.get(componentId);
	if (!component || component.commandable === false) {
		return fail(`未知元件：${componentId}`);
	}
	if (action === "query") return ok(queryComponent(componentId));
	if (!canMutate(origin)) {
		return fail("修改元件设置需要管理员权限；可使用 query 查询");
	}
	const oldMode = getComponentMode(componentId);
	if (action === "disable") {
		if (oldMode === "disable") return ok(`${componentId} 当前已是禁用状态`);
		const notice = componentNotice(origin, componentId, "disable");
		system.run(() => {
			if (setComponentMode(componentId, "disable")) sendNoticeToAll(notice);
		});
		return ok();
	}
	if (!isModeAllowed(componentId, action)) {
		const available = [...getAllowedModes(componentId), "disable", "query"];
		return fail(`${componentId} 当前模式不支持动作 ${action}；可用：${available.join(" / ")}`);
	}
	if (oldMode === action) {
		return ok(`${componentId} 当前已是 ${describeMode(componentId, action)}（${action}）`);
	}
	const notice = componentNotice(origin, componentId, action);
	system.run(() => {
		if (setComponentMode(componentId, action)) sendNoticeToAll(notice);
	});
	return ok();
}

function handleDisplayRange(origin, value) {
	if (value === "query") {
		const level = getDisplayRange();
		const distances = getRangeDistances(level);
		return ok(`display_range: ${level}（水平 ${distances.horizontal} / 垂直 ${distances.vertical}）`);
	}
	if (!canMutate(origin)) {
		return fail("设置显示范围需要管理员权限；可使用 query 查询");
	}
	if (!RANGE_LEVELS[value]) {
		return fail(`未知范围：${value}；可用 near / medium / far / query`);
	}
	const oldLevel = getDisplayRange();
	const distances = getRangeDistances(value);
	if (oldLevel === value) {
		return ok(`显示范围当前已是 ${value}（水平 ${distances.horizontal} / 垂直 ${distances.vertical}）`);
	}
	const notice = rangeNotice(origin, value);
	system.run(() => {
		if (setDisplayRange(value)) sendNoticeToAll(notice);
	});
	return ok();
}

function handleAroundPlayer(origin, targets, state) {
	const source = origin?.sourceEntity;
	if (!source || source.typeId !== "minecraft:player") {
		return fail("该指令只能由玩家执行");
	}
	if (!Array.isArray(targets) || targets.length === 0) {
		return fail("没有匹配的玩家");
	}
	const enable = state === "on";
	if (state !== "on" && state !== "off") {
		return fail(`未知状态：${state}；可用 on / off`);
	}
	if (!isAdmin(source)) {
		if (enable) return fail("非管理员不能执行 on");
		const allSelf = targets.every((target) => target.id === source.id);
		if (!allSelf) return fail("非管理员只能对自己执行 off");
	}

	const changedTargets = [];
	const seen = new Set();
	for (const target of targets) {
		if (seen.has(target.id)) continue;
		seen.add(target.id);
		if (isAroundEnabled(target.id) !== enable) changedTargets.push(target);
	}
	if (changedTargets.length === 0) {
		return ok(`周围扫描状态未变化（${targets.length} 个目标）`);
	}
	const notice = aroundNotice(origin, changedTargets, enable);
	system.run(() => {
		for (const target of changedTargets) setAroundEnabled(target.id, enable);
		const recipients = [source, ...changedTargets];
		for (const player of world.getAllPlayers()) {
			if (isAdmin(player)) recipients.push(player);
		}
		sendNoticeToPlayers(recipients, notice);
	});
	return ok();
}

try {
	system.beforeEvents.startup.subscribe((event) => {
		const registry = event.customCommandRegistry;
		registry.registerEnum(COMPONENT_ENUM, COMPONENT_ENUM_VALUES);
		registry.registerEnum(ACTION_ENUM, ACTION_ENUM_VALUES);
		registry.registerEnum(RANGE_ENUM, RANGE_ENUM_VALUES);
		registry.registerEnum(ONOFF_ENUM, ONOFF_ENUM_VALUES);

		registry.registerCommand(
			{
				name: "rssd:components",
				description: "设置或查询单个元件的显示方式",
				permissionLevel: CommandPermissionLevel.Any,
				cheatsRequired: false,
				mandatoryParameters: [
					{ name: COMPONENT_ENUM, type: CustomCommandParamType.Enum },
					{ name: ACTION_ENUM, type: CustomCommandParamType.Enum },
				],
			},
			handleComponents,
		);
		registry.registerCommand(
			{
				name: "rssd:display_range",
				description: "设置或查询周围显示范围",
				permissionLevel: CommandPermissionLevel.Any,
				cheatsRequired: false,
				mandatoryParameters: [
					{ name: RANGE_ENUM, type: CustomCommandParamType.Enum },
				],
			},
			handleDisplayRange,
		);
		registry.registerCommand(
			{
				name: "rssd:around_player",
				description: "开启或关闭玩家的周围扫描",
				permissionLevel: CommandPermissionLevel.Any,
				cheatsRequired: false,
				mandatoryParameters: [
					{ name: "targets", type: CustomCommandParamType.PlayerSelector },
					{ name: ONOFF_ENUM, type: CustomCommandParamType.Enum },
				],
			},
			handleAroundPlayer,
		);
		registry.registerCommand(
			{
				name: "rssd:help",
				description: "查看当前模式、显示范围与指令用法",
				permissionLevel: CommandPermissionLevel.Any,
				cheatsRequired: false,
			},
			handleHelp,
		);
	});
} catch {
	// 自定义命令注册失败时不影响主显示逻辑
}
