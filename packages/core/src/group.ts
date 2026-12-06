import {
	isLevelNode,
	levelNodeData,
	LevelNodeTypesExcept,
	LevelNodeWith,
	levelNodeWithGroup,
} from '@grab-tools/level-format/nodes';
import {
	LevelNode,
	LevelNodeFinish,
	LevelNodeGroup,
	LevelNodeLobbyTerminal,
	LevelNodeStart,
	Vector,
} from '@grab-tools/level-format/proto';
import { append } from '@grab-tools/shared/utils';
import { Quaternion, Vector3 } from 'three';

export function levelNodeGroupFrom(
	overrides: Partial<LevelNodeGroup> &
		Required<Pick<LevelNodeGroup, 'childNodes'>>,
) {
	const center = get_nodes_center(overrides.childNodes);
	place_nodes_around(overrides.childNodes, center);

	return levelNodeWithGroup({
		position: center,
		...overrides,
	});
}

export function place_nodes_around(nodes: LevelNode[], center: Vector) {
	nodes.forEach((node) => {
		const data = levelNodeData(node);

		data.position ??= {};
		data.position.x = (data.position.x ?? 0) - (center.x ?? 0);
		data.position.y = (data.position.y ?? 0) - (center.y ?? 0);
		data.position.z = (data.position.z ?? 0) - (center.z ?? 0);
	});
}

export function get_nodes_center(nodes: LevelNode[]): Vector {
	const positions = nodes.map((node) => {
		const data = levelNodeData(node);

		return {
			x: data.position?.x ?? 0,
			y: data.position?.y ?? 0,
			z: data.position?.z ?? 0,
		};
	});

	const min = { x: Infinity, y: Infinity, z: Infinity };
	const max = { x: -Infinity, y: -Infinity, z: -Infinity };

	for (const position of positions) {
		min.x = Math.min(min.x, position.x);
		min.y = Math.min(min.y, position.y);
		min.z = Math.min(min.z, position.z);

		max.x = Math.max(max.x, position.x);
		max.y = Math.max(max.y, position.y);
		max.z = Math.max(max.z, position.z);
	}

	const center = {
		x: (min.x + max.x) / 2,
		y: (min.y + max.y) / 2,
		z: (min.z + max.z) / 2,
	};

	return { x: center.x, y: center.y, z: center.z };
}

export function ungroupNode(group: LevelNodeWith<LevelNodeGroup>): LevelNode[] {
	const group_position = new Vector3(
		group.levelNodeGroup.position?.x ?? 0,
		group.levelNodeGroup.position?.y ?? 0,
		group.levelNodeGroup.position?.z ?? 0,
	);
	const group_quaternion = new Quaternion(
		group.levelNodeGroup.rotation?.x ?? 0,
		group.levelNodeGroup.rotation?.y ?? 0,
		group.levelNodeGroup.rotation?.z ?? 0,
		group.levelNodeGroup.rotation?.w ?? 0,
	);
	const group_scale = new Vector3(
		group.levelNodeGroup.scale?.x ?? 0,
		group.levelNodeGroup.scale?.y ?? 0,
		group.levelNodeGroup.scale?.z ?? 0,
	);

	const child_nodes = group.levelNodeGroup.childNodes ?? [];

	child_nodes.forEach((node) => {
		if (!isLevelNode(node)) return;
		if (isLevelNode(node, 'levelNodeStart')) return;
		if (isLevelNode(node, 'levelNodeFinish')) return;

		const data =
			levelNodeData<
				LevelNodeTypesExcept<
					[LevelNodeStart, LevelNodeFinish, LevelNodeLobbyTerminal]
				>
			>(node);

		const position = new Vector3(
			data.position?.x ?? 0,
			data.position?.y ?? 0,
			data.position?.z ?? 0,
		);
		const quaternion = new Quaternion(
			data.rotation?.x ?? 0,
			data.rotation?.y ?? 0,
			data.rotation?.z ?? 0,
			data.rotation?.w ?? 0,
		);
		const scale = new Vector3(
			'scale' in data
				? typeof data.scale === 'number'
					? data.scale
					: (data.scale?.x ?? 0)
				: 0,
			'scale' in data
				? typeof data.scale === 'number'
					? data.scale
					: (data.scale?.y ?? 0)
				: 0,
			'scale' in data
				? typeof data.scale === 'number'
					? data.scale
					: (data.scale?.z ?? 0)
				: 0,
		);

		scale.multiply(group_scale);
		quaternion.premultiply(group_quaternion);
		position
			.multiply(group_scale)
			.applyQuaternion(group_quaternion)
			.add(group_position);

		if (data.position) {
			data.position.x = position.x;
			data.position.y = position.y;
			data.position.z = position.z;
		}
		if (data.rotation) {
			data.rotation.x = quaternion.x;
			data.rotation.y = quaternion.y;
			data.rotation.z = quaternion.z;
			data.rotation.w = quaternion.w;
		}
		if ('scale' in data && data.scale && typeof data.scale === 'object') {
			data.scale.x = scale.x;
			data.scale.y = scale.y;
			data.scale.z = scale.z;
		}
		if ('scale' in data && data.scale && typeof data.scale === 'number') {
			data.scale = scale.x;
		}
		if ('radius' in data && data.radius) {
			data.radius = scale.x / 2;
		}
	});

	return child_nodes;
}

export function recursiveUngroup(nodes?: LevelNode[]): LevelNode[] {
	if (!nodes || nodes.length === 0) return [];

	let index = nodes.findIndex((node) => isLevelNode(node, 'levelNodeGroup'));
	while (index !== -1) {
		const [node] = nodes.splice(index, 1);

		if (node && isLevelNode(node, 'levelNodeGroup')) {
			append(nodes, ungroupNode(node));
		}

		index = nodes.findIndex((levelnode) =>
			isLevelNode(levelnode, 'levelNodeGroup'),
		);
	}

	return nodes;
}
