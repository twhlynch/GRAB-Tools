import { Level, LevelNode } from '@grab-tools/level-format/proto';
import { load } from './root';
import { ambienceSettings } from './utils';

export { ambienceSettings };

export function decodeLevel(buffer: ArrayBuffer): Level | null {
	try {
		const root = load();

		const message = root.lookupType('COD.Level.Level');
		const decoded = message.decode(new Uint8Array(buffer));

		const level: Level = message.toObject(decoded, {
			longs: Number,
		});

		return level;
	} catch (e) {
		if (e instanceof Error) {
			console.error('Invalid level data: ' + e.message);
		}
		return null;
	}
}

export function encodeLevel(level: Level) {
	const root = load();
	const message = root.lookupType('COD.Level.Level');

	const errMsg = message.verify(level);
	if (errMsg) {
		console.error(errMsg);
		return null;
	}

	return message.encode(message.fromObject(level)).finish();
}

export function createLevel(
	nodes: LevelNode[] = [],
	title = 'New Level',
	description = 'Made with GRAB Tools',
	creators?: string[] | string,
	checkpoints = 10,
	horizon = {
		a: 1.0,
		b: 0.9574,
		g: 0.9574,
		r: 0.916,
	},
	zenith = {
		a: 1.0,
		b: 0.73,
		g: 0.476,
		r: 0.28,
	},
	sunAltitude = 45,
	sunAzimuth = 315,
	sunSize = 1,
	fogDensity = 0,
): Level {
	if (Array.isArray(creators)) {
		creators = creators.join(', ');
	}
	return {
		title: title,
		creators: creators,
		description: description,
		tags: [],
		maxCheckpointCount: checkpoints,
		defaultSpawnPointID: 0,
		unlisted: false,
		showReplays: true,
		complexity: 0,
		ambienceSettings: ambienceSettings(
			horizon,
			zenith,
			sunAltitude,
			sunAzimuth,
			sunSize,
			fogDensity,
		),
		levelNodes: nodes,
	};
}
