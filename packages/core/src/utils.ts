import {
	Color,
	Level,
	LevelNode,
	LevelNodeMaterial,
	LevelNodeShape,
	Vector,
} from '@grab-tools/level-format/proto';
import { append } from '@grab-tools/shared/utils';
import { Object3D, Vector3 } from 'three';
import { markRaw, type Raw } from 'vue';
import { LevelNodeObject } from './levelNodes';
import { unmodded_root } from './root';

export function isObject3D(object: unknown): object is Object3D {
	return object instanceof Object3D;
}

export function materials() {
	return unmodded_root().COD.Level.LevelNodeMaterial;
}

export function shapes() {
	return unmodded_root().COD.Level.LevelNodeShape;
}

export function traverse_node(node: LevelNode, func: (n: LevelNode) => void) {
	if (node.levelNodeGroup?.childNodes?.length) {
		node.levelNodeGroup.childNodes.forEach((child) =>
			traverse_node(child, func),
		);
	}
	func(node);
}

export function random_material(): LevelNodeMaterial {
	const options = Object.values(materials()).filter(
		(option) => option !== materials().TRIGGER,
	);
	const length = options.length;
	return options[Math.floor(Math.random() * length)] as LevelNodeMaterial;
}
export function random_shape(): LevelNodeShape {
	const length =
		Object.entries(shapes()).length - shapes().__END_OF_SPECIAL_PARTS__ - 1;
	return 1000 + Math.floor(Math.random() * length);
}

export function add_nodes(level: Level, nodes: LevelNode[] | undefined) {
	append((level.levelNodes ??= []), nodes);
}

export function json_parse<T>(text: string): T | null {
	try {
		return JSON.parse(text) as T;
	} catch (e) {
		if (e instanceof Error) {
			e.message = 'Invalid JSON: ' + e.message;
			window.toast(e, 'error');
		}
		return null;
	}
}

export function format_type(type: string) {
	return type
		.split('_')
		.map(
			(word) =>
				word.charAt(0).toUpperCase() + word.toLowerCase().slice(1),
		)
		.join(' ');
}

export function object_contains(object: Object3D, child: Object3D) {
	let current = child.parent;
	while (current) {
		if (current === object) return true;
		current = current.parent;
	}
	return false;
}

export function copy_object_id(object: LevelNodeObject) {
	const id = object.userData.id;
	void navigator.clipboard.writeText(String(id));
}

export function random_ambience() {
	const random_float = () => {
		return 2000 * Math.random() - 1000;
	};

	return ambienceSettings(
		{
			r: random_float(),
			g: random_float(),
			b: random_float(),
		},
		{
			r: random_float(),
			g: random_float(),
			b: random_float(),
		},
		random_float(),
		random_float(),
		random_float(),
		random_float(),
	);
}

export function Vector3toTHREE(vector: Vector | undefined): Vector3 {
	return new Vector3(vector?.x ?? 0, vector?.y ?? 0, vector?.z ?? 0);
}

declare const StrictRawSymbol: unique symbol;

export type StrictRaw<T extends object> = Raw<T> & {
	[StrictRawSymbol]: true;
};

export function markRawStrict<T extends object>(value: T): StrictRaw<T> {
	return markRaw(value) as StrictRaw<T>;
}

export function ambienceSettings(
	horizon?: Color,
	zenith?: Color,
	sunAltitude?: number,
	sunAzimuth?: number,
	sunSize?: number,
	fogDensity?: number,
) {
	if (!(
		horizon ||
		zenith ||
		sunAzimuth ||
		sunAltitude ||
		sunSize ||
		fogDensity
	)) {
		horizon = {
			a: 1.0,
			b: 0.9574,
			g: 0.9574,
			r: 0.916,
		};
		zenith = {
			a: 1.0,
			b: 0.73,
			g: 0.476,
			r: 0.28,
		};
		sunAltitude = 45;
		sunAzimuth = 315;
		sunSize = 1;
		fogDensity = 0;
	}
	return {
		skyHorizonColor: horizon ?? { r: 0, g: 0, b: 0 },
		skyZenithColor: zenith ?? { r: 0, g: 0, b: 0 },
		sunAltitude: sunAltitude ?? 0,
		sunAzimuth: sunAzimuth ?? 0,
		sunSize: sunSize ?? 0,
		fogDensity: fogDensity ?? 0,
	};
}
