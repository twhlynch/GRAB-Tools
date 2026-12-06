import {
	isLevelNode,
	LevelNodeKey,
	LevelNodeTypeFor,
	LevelNodeTypes,
} from '@grab-tools/level-format/nodes';
import { LevelNode } from '@grab-tools/level-format/proto';
import { LevelNodeObject as LoaderLevelNodeObject } from '@grab-tools/level-loader/levelNodes';
import { isObject3D } from '@grab-tools/shared/three';
import {
	BoxGeometry,
	EdgesGeometry,
	Group,
	Line,
	LineBasicMaterial,
	LineSegments,
} from 'three';

type GroupBoundsIgnore<T> = T & {
	userData: { groupBoundsIgnore: boolean };
};

export type LineWithConnectionData = GroupBoundsIgnore<Line> & {
	userData: { object: LevelNodeObject; target: LevelNodeObject };
};

// editor only data attached to a loaded level node object
interface LevelNodeObjectUserData {
	animation_paths?: GroupBoundsIgnore<Group>[];
	relevant_animation_paths?: (GroupBoundsIgnore<Group> & {
		userData: { object: LevelNodeObject };
	})[];
	relevant_connections?: LineWithConnectionData[];
	trigger_connections?: LineWithConnectionData[];
	gasm_connections?: LineWithConnectionData[];
	group_bounds?: GroupBoundsIgnore<
		LineSegments<
			GroupBoundsIgnore<EdgesGeometry<BoxGeometry>>,
			LineBasicMaterial
		>
	>;
}

// loaded level node object extended with the data the editor needs
export type LevelNodeObject<T extends LevelNodeTypes = never> =
	LoaderLevelNodeObject<T> & {
		userData: LevelNodeObjectUserData;
	};

// type guards for LevelNodeObjects
export function isLevelNodeObject<K extends LevelNodeKey>(
	object: unknown,
	key: K,
): object is LevelNodeObject<LevelNodeTypeFor<K>>;
export function isLevelNodeObject(object: unknown): object is LevelNodeObject;
export function isLevelNodeObject(
	object: unknown,
	key?: LevelNodeKey,
): boolean {
	return (
		isObject3D(object) &&
		'node' in object.userData &&
		(key
			? isLevelNode(object.userData.node as LevelNode, key)
			: isLevelNode(object.userData.node as LevelNode))
	);
}
