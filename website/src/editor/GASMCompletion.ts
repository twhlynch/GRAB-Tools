import { DIRECTIVES, get_instruction_name } from '@/editor/AssemblyConversion';
import {
	acceptCompletion,
	autocompletion,
	Completion,
	CompletionContext,
	CompletionResult,
} from '@codemirror/autocomplete';
import { keymap } from '@codemirror/view';
import { SPECIAL_REGISTERS } from '@grab-tools/core/registers';
import { LevelNodeWith } from '@grab-tools/level-format/nodes';
import { LevelNodeGASM } from '@grab-tools/level-format/proto';
import { load } from '@grab-tools/level-loader/root';
import { EditorView } from 'codemirror';

const instruction_map = load().COD.Level.InstructionData.Type;
const instructions_list = Object.keys(instruction_map)
	.map(get_instruction_name)
	.map((label) => ({
		label,
		type: 'function',
	}));

const special_registers = SPECIAL_REGISTERS.map((label) => ({
	label,
	type: 'class',
}));
const directives = Object.values(DIRECTIVES).map((label) => ({
	label,
	type: 'function',
}));

let node_completions: Completion[] = [];
let json_completions: Completion[] = [];

export function update_json_completions(node: LevelNodeWith<LevelNodeGASM>) {
	const program = (node.levelNodeGASM.program ??= {});
	const labels = program.labels ?? [];
	const iregisters = program.inputRegisters ?? [];
	const oregisters = program.outputRegisters ?? [];
	const ioregisters = program.inoutRegisters ?? [];
	json_completions = [...labels, ...iregisters, ...oregisters, ...ioregisters]
		.map((e) => e.name ?? '')
		.map((label) => ({
			label,
			type: 'variable',
		}));
}

export function update_text_completions(text: string) {
	node_completions = text
		.trim()
		.split(/\s+/)
		.map((label) => ({
			label,
			type: 'type',
		}));
}

function completion(context: CompletionContext): CompletionResult | null {
	const word = context.matchBefore(/[^\s]*/);
	if (!word || (word.from === word.to && !context.explicit)) return null;

	const completions_list = [
		...new Map(
			[
				...node_completions,
				...json_completions,
				...special_registers,
				...instructions_list,
				...directives,
			].map((item) => [item.label, item]),
		).values(),
	];

	const options = completions_list.filter(
		(comp) =>
			comp.label.toLowerCase().includes(word.text.toLowerCase()) &&
			comp.label.toLowerCase() !== word.text.toLowerCase(),
	);

	return {
		from: word.from,
		options: options,
	};
}

function updater() {
	return EditorView.updateListener.of((update) => {
		if (!update.docChanged) return;
		update_text_completions(update.view.state.doc.toString());
	});
}

function tab_complete() {
	return keymap.of([
		{
			key: 'Tab',
			run: acceptCompletion,
		},
	]);
}

export function gasmCompletion() {
	return [
		autocompletion({ override: [completion] }),
		updater(),
		tab_complete(),
	];
}
