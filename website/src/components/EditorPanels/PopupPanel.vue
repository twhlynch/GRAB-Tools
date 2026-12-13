<script lang="ts">
import { defineComponent, PropType } from 'vue';
import type {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	CheckboxInput,
	Input,
	InputResults,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	OptionInput,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	RadioInput,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	RangeInput,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	UnspecifiedInput,
} from './inputs';

export default defineComponent({
	props: {
		inputs: {
			type: Array as PropType<Input[]>,
			required: false,
		},
		func: {
			type: Function as PropType<(...data: InputResults<Input[]>) => void | Promise<void>>,
			required: false,
		},
	},
	data() {
		return {
			visible: false,
			remove_events: undefined as (() => void) | undefined,
		};
	},
	watch: {
		inputs(value) {
			if (value) {
				this.visible = true;
			} else {
				this.visible = false;
			}
		},
	},
	mounted() {
		const click = this.click.bind(this);
		const keydown = this.keydown.bind(this);
		document.addEventListener('mousedown', click);
		document.addEventListener('touchstart', click);
		document.addEventListener('keydown', keydown);
		this.remove_events = () => {
			document.removeEventListener('mousedown', click);
			document.removeEventListener('touchstart', click);
			document.removeEventListener('keydown', keydown);
		};
	},
	unmounted() {
		this.remove_events?.();
	},
	methods: {
		run() {
			const data = this.inputs!.map((input, index) => {
				if (input.type === 'file') {
					return Array.from(
						(this.$refs[`input-${index}`] as HTMLInputElement[])[0]!.files!,
					);
				}
				if (input.type === 'checkbox') {
					return (this.$refs[`input-${index}`] as HTMLInputElement[])[0]!.checked;
				}
				if (input.type === 'radio') {
					const refs = this.$refs[`input-${index}`] as
						HTMLInputElement[] | HTMLInputElement;
					const radios = Array.isArray(refs) ? refs : [refs];
					return radios.find((radio) => radio.checked)!.value;
				}
				return (this.$refs[`input-${index}`] as HTMLInputElement[])[0]!.value;
			});
			this.visible = false;
			console.log(data);
			// eslint-disable-next-line local/no-unknown-spread
			void this.func!(...data);
		},
		click(e: MouseEvent | TouchEvent) {
			if (
				this.visible &&
				this.$refs.container &&
				e.target !== this.$refs.container &&
				!(this.$refs.container as HTMLElement).contains(e.target as Node)
			) {
				this.visible = false;
			}
		},
		keydown(e: KeyboardEvent) {
			if (this.visible && e.code === 'Escape') {
				this.visible = false;
			}
		},
	},
});
</script>

<template>
	<section v-if="visible" ref="container">
		<div v-for="(input, i) in inputs" :key="i">
			<label v-if="input.label">{{ input.label }}</label>
			<select v-if="input.type === 'option'" :ref="`input-${i}`">
				<option
					v-for="(option, j) in (input as OptionInput).options"
					:key="j"
					:value="option"
					:selected="
						(input as OptionInput).default !== undefined
							? option === (input as OptionInput).default
							: j === 0
					"
				>
					{{ option }}
				</option>
			</select>
			<div v-else-if="input.type === 'radio'" class="radio-row">
				<span class="radio-name">{{ input.text }}</span>
				<div class="radio-options">
					<label v-for="(option, j) in (input as RadioInput).options" :key="j">
						{{ option }}
						<input
							:ref="`input-${i}`"
							type="radio"
							:name="`input-${i}`"
							:value="option"
							:checked="
								(input as RadioInput).default !== undefined
									? option === (input as RadioInput).default
									: j === 0
							"
						/>
					</label>
				</div>
			</div>
			<textarea
				v-else-if="input.type === 'textarea'"
				:ref="`input-${i}`"
				cols="30"
				rows="5"
				:placeholder="input.text"
			></textarea>
			<input
				v-else-if="input.type === 'range'"
				:ref="`input-${i}`"
				:type="input.type"
				:min="(input as RangeInput).min"
				:value="(input as RangeInput).value"
				:max="(input as RangeInput).max"
				:step="(input as RangeInput).step ?? 1"
				@input="
					(e) => {
						(input as RangeInput).value = Number((e.target as HTMLInputElement).value);
					}
				"
			/>
			<label v-else-if="input.type === 'checkbox'">
				{{ input.text }}
				<input
					:ref="`input-${i}`"
					type="checkbox"
					:checked="(input as CheckboxInput).default"
				/>
			</label>
			<input
				v-else
				:ref="`input-${i}`"
				:type="input.type"
				:placeholder="input.text"
				:accept="(input as UnspecifiedInput).accept"
				:multiple="(input as UnspecifiedInput).multiple"
			/>
		</div>
		<button @click="run">Run</button>
	</section>
</template>

<style scoped>
section {
	z-index: 3000;
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	background: var(--bg);
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	padding: 1rem 0.8rem;
	border-radius: 1.5rem;
}
input:not([type='checkbox']):not([type='radio']),
textarea,
select,
label:has(input[type='checkbox']),
button {
	height: 2rem;
	background-color: var(--border-color);
	border-radius: 1rem;
	padding-inline: 1rem;
	width: 100%;
	color: white;
	line-height: 2rem;
}

label:not(:has(input)) {
	font-size: var(--font-size-alt);
	opacity: 0.8;
}

label:has(input[type='checkbox']) {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	font-size: var(--font-size-alt);
	user-select: none;
}

.radio-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
}

.radio-name {
	font-size: var(--font-size-alt);
	opacity: 0.8;
	user-select: none;
}

.radio-options {
	display: flex;
	gap: 0.35rem;
}

.radio-row label {
	display: flex;
	align-items: center;
	gap: 0.35rem;
	height: 2rem;
	padding-inline: 0.7rem;
	background-color: var(--border-color);
	border-radius: 1rem;
	color: white;
	font-size: var(--font-size-alt);
	user-select: none;
	cursor: pointer;
}

.radio-row input[type='radio'] {
	width: auto;
	height: auto;
	padding: 0;
	background: none;
	border-radius: 50%;
	accent-color: var(--blue);
	cursor: pointer;
}

button {
	cursor: pointer;
	background-color: var(--blue);
}

input[type='range'] {
	-webkit-appearance: none;
	appearance: none;
	width: 100%;
	height: 10px;
	background: none;
	border-radius: 5px;
	outline: none;
	cursor: pointer;
	margin-block: 1em;
	margin-inline: 1em;
	position: relative;
}
input[type='range']::-webkit-slider-runnable-track {
	width: 100%;
	height: 10px;
	border-radius: 5px;
	background: var(--border-color);
}
input[type='range']::-webkit-slider-thumb {
	-webkit-appearance: none;
	transform: translateY(-25%);
	width: 20px;
	height: 20px;
	border-radius: 50%;
	background: var(--blue);
	cursor: pointer;
}
input[type='range']::after {
	content: attr(value);
	position: absolute;
	top: 50%;
	left: -1em;
	transform: translateY(-50%);
	font-size: 1em;
	font-weight: 700;
	color: var(--blue);
}
</style>
