import protobuf, { Root as PBRoot, Type } from 'protobufjs';
import definition from './assets/proto.proto?raw';
import { LevelNodeKey } from './nodes';
import {
	InstructionDataType,
	LevelNodeMaterial,
	LevelNodeShape,
	OperandDataType,
} from './proto';

// raw protobuf definition of the vanilla game schema
export { definition };

// bidirectional map from enum
export type EnumMap<E> = {
	[K in keyof E as K extends string ? K : never]: E[K];
} & Record<E[keyof E] & number, keyof E> &
	Record<string, number | keyof E>;

// protobuf.Root with assumed
export type Root = PBRoot & {
	COD: {
		Level: {
			LevelNode: Type & {
				oneofs: {
					content: {
						fieldsArray: { name: LevelNodeKey }[];
						oneof: LevelNodeKey[];
					};
				};
			};
			LevelNodeMaterial: typeof LevelNodeMaterial;
			LevelNodeShape: typeof LevelNodeShape;
			InstructionData: {
				Type: EnumMap<typeof InstructionDataType>;
			};
			OperandData: {
				Type: EnumMap<typeof OperandDataType>;
			};
		};
	};
};

// parse a protobuf definition into a typed root
export function parse_root(def: string): Root {
	return protobuf.parse(def).root as Root;
}

// load the vanilla proto file, does not include modded types
export function load_root(): Root {
	return parse_root(definition);
}
