import { Level } from '@grab-tools/level-format/proto';

export function downloadLevel(
	level: Uint8Array<ArrayBufferLike> | ArrayBuffer,
	name: string = Date.now().toString().slice(0, -3),
) {
	const blob = new Blob([level as BlobPart], {
		type: 'application/octet-stream',
	});

	const link = document.createElement('a');
	link.href = window.URL.createObjectURL(blob);
	link.download = name + '.level';
	link.click();
}

export function downloadJSON(
	json: Level,
	name: string = Date.now().toString().slice(0, -3),
) {
	const blob = new Blob([JSON.stringify(json, null, 2)], {
		type: 'application/json',
	});

	const link = document.createElement('a');
	link.href = window.URL.createObjectURL(blob);
	link.download = name + '.json';
	link.click();
}
