<script lang="ts">
import build_editor from '@/editor/EditorSetup';
import { foldGutter, StreamLanguage } from '@codemirror/language';
import { protobuf } from '@codemirror/legacy-modes/mode/protobuf';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { EditorSelection } from '@codemirror/state';
import { markRawStrict, StrictRaw } from '@grab-tools/level-loader/utils';
import { EditorView } from 'codemirror';
import { defineComponent } from 'vue';

export default defineComponent({
	emits: {
		set: (_: string) => true,
		close: () => true,
	},
	data() {
		return {
			view: null! as StrictRaw<EditorView>,
		};
	},
	mounted() {
		this.view = markRawStrict(
			build_editor(
				this.$refs.code_container as HTMLElement,
				'',
				StreamLanguage.define(protobuf),
				[foldGutter(), highlightSelectionMatches()],
				[...searchKeymap],
			),
		);
	},
	methods: {
		save() {
			this.$emit('set', this.view.state.doc.toString());
		},
		close() {
			this.$emit('close');
		},
		set(proto: string) {
			this.view.dispatch({
				changes: {
					from: 0,
					to: this.view.state.doc.length,
					insert: proto,
				},
			});
		},
		click(e: Event) {
			if (e.target === this.$refs.code_container) {
				this.view.focus();
				this.view.dispatch({
					selection: EditorSelection.cursor(this.view.state.doc.length),
					scrollIntoView: true,
				});
			}
		},
	},
});
</script>

<template>
	<section :ref="'editor'" @click="click">
		<div class="controls">
			<button @click="save">Save</button>
			<button @click="close">Close</button>
		</div>
		<div :ref="'code_container'" class="code-container"></div>
	</section>
</template>

<style scoped>
section {
	width: 100%;
	height: 100%;
	background-color: #141415;
	display: grid;
	grid-template-rows: 1fr 0;
	border: 5px solid #424243;
	position: relative;
}
.controls {
	position: absolute;
	right: 0.5rem;
	top: 0.5rem;
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
	z-index: 1;

	button {
		background-color: #424243;
		border-radius: 0.5rem;
		cursor: pointer;
		padding: 0.5rem 0.8rem;
		color: white;
	}
}
.code-container {
	overflow-y: scroll;
	max-height: 100%;
}
</style>
