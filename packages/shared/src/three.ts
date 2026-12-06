import { Object3D } from 'three';

export function isObject3D(object: unknown): object is Object3D {
	return object instanceof Object3D;
}

export function object_contains(object: Object3D, child: Object3D) {
	let current = child.parent;
	while (current) {
		if (current === object) return true;
		current = current.parent;
	}
	return false;
}
