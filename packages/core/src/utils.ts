import {
	Color,
	Level,
	LevelNode,
	LevelNodeMaterial,
	LevelNodeShape,
	Vector,
} from '@grab-tools/level-format/proto';
import { Root } from '@grab-tools/level-format/root';
import { append } from '@grab-tools/shared/utils';
import { Vector3 } from 'three';

export function materials(root: Root) {
	return root.COD.Level.LevelNodeMaterial;
}

export function shapes(root: Root) {
	return root.COD.Level.LevelNodeShape;
}

export function traverse_node(node: LevelNode, func: (n: LevelNode) => void) {
	if (node.levelNodeGroup?.childNodes?.length) {
		node.levelNodeGroup.childNodes.forEach((child) =>
			traverse_node(child, func),
		);
	}
	func(node);
}

export function random_material(root: Root): LevelNodeMaterial {
	const options = Object.values(materials(root)).filter(
		(option) => option !== materials(root).TRIGGER,
	);
	const length = options.length;
	return options[Math.floor(Math.random() * length)] as LevelNodeMaterial;
}
export function random_shape(root: Root): LevelNodeShape {
	const length =
		Object.entries(shapes(root)).length -
		shapes(root).__END_OF_SPECIAL_PARTS__ -
		1;
	return 1000 + Math.floor(Math.random() * length);
}

export function add_nodes(level: Level, nodes: LevelNode[] | undefined) {
	append((level.levelNodes ??= []), nodes);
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
