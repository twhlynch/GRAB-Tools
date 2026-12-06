import { LevelNodeObject } from '@grab-tools/core/levelNodes';

export function copy_object_id(object: LevelNodeObject) {
	const id = object.userData.id;
	void navigator.clipboard.writeText(String(id));
}
