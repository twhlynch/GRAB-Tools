import { DOMAIN, FORMAT_VERSION } from '@/config';
import { createLevel } from '@grab-tools/core/levels';
import { Level } from '@grab-tools/level-format/proto';

// inject the website defaults into a newly created level
export function new_level(...args: Parameters<typeof createLevel>): Level {
	const level = createLevel(...args);
	level.formatVersion = FORMAT_VERSION;
	level.creators ??= DOMAIN;
	return level;
}
