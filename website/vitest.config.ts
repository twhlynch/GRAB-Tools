import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		include: ['test/**/*.test.{js,ts}'],
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src/', import.meta.url)),
			'@grab-tools/core': fileURLToPath(
				new URL('../packages/core/src/', import.meta.url),
			),
			'@grab-tools/network': fileURLToPath(
				new URL('../packages/network/src/', import.meta.url),
			),
			'@grab-tools/level-format': fileURLToPath(
				new URL('../packages/level-format/src/', import.meta.url),
			),
			'@grab-tools/level-loader': fileURLToPath(
				new URL('../packages/level-loader/src/', import.meta.url),
			),
			'@grab-tools/shared': fileURLToPath(
				new URL('../packages/shared/src/', import.meta.url),
			),
		},
	},
});
