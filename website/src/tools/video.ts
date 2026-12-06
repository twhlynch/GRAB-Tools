import { unmodded_root } from '@/common/root';
import { asm_to_json } from '@/editor/AssemblyConversion';
import { create_connection } from '@grab-tools/core/connections';
import { materials } from '@grab-tools/core/utils';
import {
	LevelNodeWith,
	levelNodeWithGASM,
	levelNodeWithStatic,
} from '@grab-tools/level-format/nodes';
import {
	Animation,
	AnimationFrame,
	LevelNode,
	LevelNodeGASM,
	LevelNodeStatic,
} from '@grab-tools/level-format/proto';

const FRAME_INTERVAL = Math.round(1000 / 24);

async function video(
	file: File,
	width: number,
	height: number,
	mode: 'animations' | 'code',
	callback = (_: number) => {
		// noop
	},
): Promise<LevelNode[] | null> {
	if (typeof MediaStreamTrackProcessor === 'undefined') {
		window.toast(
			'MediaStreamTrackProcessor is not available on this browser. Chrome is required for this tool.',
			'warning',
		);
		return null;
	}

	const video_data = await read_video(file, callback);
	if (video_data === null) return null;

	const func = mode === 'animations' ? build_video : build_code_video;
	const level_nodes = func(video_data, width, height, callback);

	return level_nodes;
}

async function read_video(file: File, callback: (percent: number) => void) {
	console.log(file);
	if (file.size === 0) {
		window.toast('Invalid Video: Size is 0', 'misuse');
		return null;
	}

	let buffer: Uint8Array<ArrayBuffer>;
	try {
		buffer = await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => {
				const buf = new Uint8Array(reader.result as ArrayBuffer);
				resolve(buf);
			};
			reader.onerror = () => reject(new Error('Failed to read file'));
			reader.readAsArrayBuffer(file);
		});
	} catch (e) {
		if (e instanceof Error) {
			e.message = 'Invalid Video: ' + e.message;
			window.toast(e, 'error');
		}
		return null;
	}

	const blob = new Blob([buffer], {
		type: 'video/mp4',
	});
	const vid = document.createElement('video');
	vid.src = window.URL.createObjectURL(blob);
	vid.muted = true;

	try {
		await vid.play();
	} catch (e) {
		if (e instanceof Error) window.toast(e, 'error');
		return null;
	}
	const [track] = vid.captureStream().getVideoTracks();
	vid.onended = () => track!.stop();

	const processor = new MediaStreamTrackProcessor({ track: track! });
	const video_reader = processor.readable.getReader();

	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		window.toast('Failed to initialize rendering context', 'error');
		return null;
	}

	const frames = [];

	let nextFrameTime = 0;
	let finished = false;
	while (!finished) {
		const { done, value } = await video_reader.read();
		finished = done;

		if (!value) continue;

		// try to capture at right fps
		if (vid.currentTime >= nextFrameTime) {
			canvas.width = value.displayWidth;
			canvas.height = value.displayHeight;

			ctx.drawImage(value, 0, 0);

			const bitmap = await createImageBitmap(canvas);
			frames.push(bitmap);

			nextFrameTime += FRAME_INTERVAL / 1000;
			callback((vid.currentTime / vid.duration) * 90);
		}

		value.close();
	}

	return frames;
}

type SafeNode = LevelNodeWith<LevelNodeStatic> & {
	animations: (Animation & {
		frames: AnimationFrame[];
	})[];
};

function build_video(
	frames: ImageBitmap[],
	width: number,
	height: number,
	callback: (percent: number) => void,
): LevelNode[] | null {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) {
		window.toast('Failed to initialize rendering context', 'error');
		return null;
	}

	const level_nodes: SafeNode[] = [];
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			level_nodes.push({
				levelNodeStatic: {
					material: 8,
					shape: 1001,
					color1: {},
					rotation: { w: 1 },
					scale: { x: 1, y: 1, z: 1 },
					position: { x: x, y: -y },
				},
				animations: [
					{
						name: 'idle',
						frames: [
							{
								time: 0,
								position: {},
								rotation: { w: 1 },
							},
						],
						speed: 1,
					},
				],
			});
		}
	}
	const wall_node = {
		levelNodeStatic: {
			material: 8,
			shape: 1000,
			color1: { r: 1, g: 1, b: 1 },
			rotation: { w: 1 },
			scale: { x: width, y: height, z: 0.01 },
			position: { x: width / 2 - 0.5, y: -(height / 2 - 0.5) },
		},
	};

	for (const [i, frame] of frames.entries()) {
		callback(90 + 10 * (Number(i) / frames.length));

		// these may be redundant
		ctx.drawImage(frame, 0, 0, width, height);
		const imageData = ctx.getImageData(0, 0, width, height);

		for (let x = 0; x < width; x++) {
			for (let y = 0; y < height; y++) {
				const index = x + y * width;
				const data_index = index * 4;
				const r = imageData.data[data_index]! / 255;
				const g = imageData.data[data_index + 1]! / 255;
				const b = imageData.data[data_index + 2]! / 255;
				const brightness = Math.sqrt(
					0.299 * Math.pow(r, 2) +
						0.587 * Math.pow(g, 2) +
						0.114 * Math.pow(b, 2),
				);
				const z = Math.round(brightness * 0.5 * 1000) / 1000;
				const pixel_frames = level_nodes[index]!.animations[0]!.frames; // always [index] and always has an animation
				let last_frame = pixel_frames[pixel_frames.length - 1]!; // always 1 or more frames
				const is_dupe =
					pixel_frames.length >= 1 && z === last_frame.position?.z;
				const has_dedupe =
					pixel_frames.length >= 2 &&
					z === pixel_frames[pixel_frames.length - 2]!.position?.z; // i did >= 2

				if (is_dupe) {
					if (!has_dedupe) {
						pixel_frames.push({
							time: last_frame.time,
							position: { z: last_frame.position?.z ?? 0 },
							rotation: { w: 1 },
						});
						last_frame = pixel_frames[pixel_frames.length - 1]!; // always 1 frame
					}
					last_frame.time = Number(i) * (1 / 24);
				} else {
					pixel_frames.push({
						time: Number(i) * (1 / 24),
						position: { z },
						rotation: { w: 1 },
					});
				}
			}
		}
	}

	return [...level_nodes, wall_node];
}

interface Instruction {
	line: string;
	x: number;
	y: number;
}

/**
 * connection names must be 4 characters
 * joins last 2 digits of x and y 0 padded
 * overlapping keys such as 0 and 100 -> 00 should not show up in the same node
 */
function connection_key(x: number, y: number): string {
	const x_str = String(x).padStart(2, '0').slice(-2);
	const y_str = String(y).padStart(2, '0').slice(-2);
	return `${x_str}${y_str}`;
}

function build_code_video(
	bitmaps: ImageBitmap[],
	width: number,
	height: number,
	callback: (percent: number) => void,
): LevelNode[] | null {
	const { DEFAULT_COLORED } = materials(unmodded_root());
	const MAX_INSTRUCTIONS_PER_FRAME = 80;
	const PIXELS_PER_CODE_BLOCK = Math.floor(
		// (LIMIT - (sleep, goto, label) - 1) / |{r, g, b}|
		(MAX_INSTRUCTIONS_PER_FRAME - 3 - 1) / 3,
	);
	const static_nodes: LevelNodeWith<LevelNodeStatic>[] = [];
	const code_nodes: LevelNodeWith<LevelNodeGASM>[] = [];

	// parse video data
	const vid = bitmaps_to_frames(bitmaps, width, height);
	if (!vid.length) return null;

	callback(95);

	// create pixels
	for (let x = 0; x < width; x++) {
		for (let y = 0; y < height; y++) {
			static_nodes.push(levelNodeWithStatic());
			const { levelNodeStatic: pixel_node } =
				static_nodes[static_nodes.length - 1]!;
			pixel_node.material = DEFAULT_COLORED;
			pixel_node.position = { x, y: -y };
		}
	}

	const last: Record<string, { r: number; g: number; b: number }> = {};

	// assembly for lines to run each frame
	const video_asm: Instruction[][] = vid.map((frame) =>
		// update rgb values that change
		frame.flatMap((p) => {
			const key = connection_key(p.x, p.y);
			const prev = (last[key] ??= { r: 0, g: 0, b: 0 });

			return (['r', 'g', 'b'] as const).flatMap((c) => {
				if (prev[c] === p[c]) return [];
				prev[c] = p[c];
				return [
					{
						line: `SET ${key}.Col.${c.toUpperCase()} ${p[c]}`,
						x: p.x,
						y: p.y,
					},
				];
			});
		}),
	);

	// a final frame to reset to black
	const reset_asm: Instruction[] = [...Array<undefined>(width)].flatMap(
		(_, x) =>
			[...Array<undefined>(height)].flatMap((__, y) =>
				['R', 'G', 'B'].map((c) => ({
					line: `SET ${connection_key(x, y)}.Col.${c} 0`,
					x,
					y,
				})),
			),
	);

	// all the frames
	const frames_asm = [...video_asm, reset_asm];

	// number of code blocks to stay under the frame limit
	const code_block_count = Math.ceil(
		(width * height) / PIXELS_PER_CODE_BLOCK,
	);

	// build code blocks
	for (let blk_index = 0; blk_index < code_block_count; blk_index++) {
		const code = levelNodeWithGASM();
		const { levelNodeGASM: code_node } = code;

		const x = Math.floor((blk_index * 25) / height);
		const y = (blk_index * 25) % height;

		code_node.startActive = true;
		(code_node.position ??= {}).z = -2;
		code_node.position.x = x;
		code_node.position.y = -y;

		code_nodes.push(code);
	}

	const sleep = `\nSLEEP ${FRAME_INTERVAL}\n`;

	const connection_map: Record<number, true> = {};
	const connection_keys: Record<number, Set<string>> = {};
	const connect = (block_index: number, x: number, y: number) => {
		const block = code_nodes[block_index]!;
		const pixel_index = y + x * height;
		if (connection_map[pixel_index]) return;
		connection_map[pixel_index] = true;

		const key = connection_key(x, y);
		const keys = (connection_keys[block_index] ??= new Set());
		if (keys.has(key)) {
			window.toast(
				`Duplicate connection "${key}" in block ${block_index}`,
				'error',
			);
		}

		keys.add(key);

		create_connection(
			block,
			static_nodes[pixel_index],
			pixel_index + 1,
			'color',
			key,
		);
	};

	// per code block assembly
	const asm: string[][] = [];

	// distribute code somewhat evenly
	for (const frame_asm of frames_asm) {
		// distribute pixel change lines to their assigned block
		for (const line of frame_asm) {
			const block_index = Math.floor(
				(line.y + line.x * height) / PIXELS_PER_CODE_BLOCK,
			);
			(asm[block_index] ??= []).push(line.line);
			connect(block_index, line.x, line.y);
		}

		// add sleep to ALL blocks every frame
		for (let blk_index = 0; blk_index < code_block_count; blk_index++) {
			(asm[blk_index] ??= []).push(sleep);
		}
	}

	for (let blk_index = 0; blk_index < code_block_count; blk_index++) {
		const block_asm = asm[blk_index]!;
		const code_block = code_nodes[blk_index]!;

		asm_to_json(
			'LABEL l\n' +
				// display video
				block_asm.join('\n') +
				// reset to zero
				sleep +
				// loop forever
				'GOTO l\n',
			code_block,
		);
	}

	return [...static_nodes, ...code_nodes];
}

interface Pixel {
	x: number;
	y: number;
	r: number;
	g: number;
	b: number;
}

type Frame = Pixel[];

function bitmap_to_frame(
	bitmap: ImageBitmap,
	width: number,
	height: number,
	ctx: OffscreenCanvasRenderingContext2D,
): Frame {
	ctx.clearRect(0, 0, width, height);
	ctx.drawImage(bitmap, 0, 0, width, height);

	const { data } = ctx.getImageData(0, 0, width, height);
	const frame: Frame = [];

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			frame.push({
				x,
				y,
				r: data[i]!,
				g: data[i + 1]!,
				b: data[i + 2]!,
			});
		}
	}

	return frame;
}

function bitmaps_to_frames(
	bitmaps: ImageBitmap[],
	width: number,
	height: number,
): Frame[] {
	if (bitmaps.length === 0) return [];
	if (bitmaps[0] === undefined) return [];

	const canvas = new OffscreenCanvas(width, height);
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) return [];

	return bitmaps.map((bitmap) => bitmap_to_frame(bitmap, width, height, ctx));
}

export default {
	video,
};
