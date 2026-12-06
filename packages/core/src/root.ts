import {
	definition,
	load_root,
	parse_root,
	Root,
} from '@grab-tools/level-format/root';

let protobuf_definition: string = definition;
let current_root: Root | undefined;
const vanilla_root: Root = load_root();

export function load(): Root {
	return (current_root ??= parse_root(protobuf_definition));
}

export function set_protobuf(new_definition: string) {
	console.log('protobuf');
	protobuf_definition = new_definition;
	current_root = parse_root(protobuf_definition);
}

export function get_protobuf(): string {
	return protobuf_definition;
}

export function unmodded_root() {
	return vanilla_root;
}

export function unmodded_definition() {
	return definition;
}
