import { load, set_protobuf, unmodded_definition } from '@grab-tools/core/root';

export {
	get_protobuf,
	load,
	set_protobuf,
	unmodded_definition,
	unmodded_root,
} from '@grab-tools/core/root';

/**
 * Inject the available modded materials and shapes into the protobuf
 * definition, everything outside of -2000 to 2000 that the game defines
 * normally.
 */
export function add_modded_types(def: string): string {
	const root = load();

	let modded_shapes = '';
	let modded_materials = '';

	const current_materials = Object.values(root.COD.Level.LevelNodeMaterial);
	const current_shapes = Object.values(root.COD.Level.LevelNodeShape);

	for (let i = -2000; i < 2000; i++) {
		if (!current_materials.includes(i)) {
			modded_materials += `_M${i}=${i};`.replace('-', 'N');
		}
		if (!current_shapes.includes(i)) {
			modded_shapes += `_S${i}=${i};`.replace('-', 'N');
		}
	}

	def = def.replace(
		'// modded materials',
		`// modded materials\n  ${modded_materials}`,
	);
	def = def.replace(
		'// modded shapes',
		`// modded shapes\n  ${modded_shapes}`,
	);

	return def;
}

// apply modded types to the runtime protobuf definition
set_protobuf(add_modded_types(unmodded_definition()));
