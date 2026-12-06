import {
	LevelNodeKey,
	LevelNodeTypes,
	LevelNodeWith,
	LevelNodeWithAny,
} from '@grab-tools/level-format/nodes';
import { Animation } from '@grab-tools/level-format/proto';
import {
	IUniform,
	Mesh,
	Object3D,
	Quaternion,
	ShaderMaterial,
	Vector3,
} from 'three';

// object type as created by the loader
// - all of Object3D
// - optionally Mesh excluding material
// - shader material
// - other custom properties
// - is<Node>
export type LevelNodeObject<T extends LevelNodeTypes = never> = Partial<
	Omit<Mesh, 'material' | keyof Object3D>
> &
	Object3D & {
		material?: ShaderMaterial & {
			uniforms: {
				fogEnabled: IUniform<number>;
				isSelected: IUniform<boolean>;
			};
		};
		initialPosition: Vector3;
		initialRotation: Quaternion;
		userData: {
			id: number;
			node: [T] extends [never] ? LevelNodeWithAny : LevelNodeWith<T>;
			animation?: Animation;
			currentFrameIndex?: number;
			update?: (delta: number) => void;
		} & {
			[
				K in LevelNodeKey as K extends `levelNode${infer S}`
					? `is${S}`
					: K
			]?: boolean;
		};
	};
