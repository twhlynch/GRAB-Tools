import { unmodded_root } from '@/common/root';
import { Menu } from '@/components/EditorPanels/menu';
import { format_type, materials, shapes } from '@grab-tools/core/utils';
import {
	LevelNodeKey,
	levelNodeMetadata,
} from '@grab-tools/level-format/nodes';
import {
	LevelNodeMaterial,
	LevelNodeShape,
} from '@grab-tools/level-format/proto';

export function shape_menu(func: (shape: LevelNodeShape) => void): Menu {
	return {
		...Object.fromEntries(
			Array.from(
				{
					length:
						Object.entries(shapes(unmodded_root())).length -
						shapes(unmodded_root()).__END_OF_SPECIAL_PARTS__ -
						1,
				},
				(_, i) => {
					return [
						format_type(shapes(unmodded_root())[1000 + i]!),
						{
							func: () => {
								func(1000 + i);
							},
						},
					];
				},
			),
		),
	};
}

export function material_menu(
	func: (material: LevelNodeMaterial) => void,
): Menu {
	return {
		...Object.fromEntries(
			Array.from(
				{
					length: Object.entries(materials(unmodded_root())).length,
				},
				(_, i) => {
					return [
						format_type(materials(unmodded_root())[i]!),
						{
							func: () => {
								func(i);
							},
							num: i,
						},
					] as [string, { func: () => void; num: LevelNodeMaterial }];
				},
			).filter((item) => item[1].num !== LevelNodeMaterial.TRIGGER),
		),
	};
}

export function type_menu(
	func: (type: LevelNodeKey) => void,
	exclude: LevelNodeKey[] = [],
): Menu {
	return {
		...Object.fromEntries(
			levelNodeMetadata
				.filter((metadata) => !exclude.includes(metadata.camel))
				.map((metadata) => [
					metadata.scope,
					{
						func: () => {
							func(metadata.camel);
						},
					},
				]),
		),
	};
}
