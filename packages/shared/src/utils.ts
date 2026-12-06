export function append<T>(target: T[], items: T[] | undefined) {
	for (const item of items ?? []) {
		target.push(item);
	}
}

export function maximum(values: number[], init = -Infinity) {
	let max = init;

	for (const value of values) {
		max = Math.max(max, value);
	}

	return max;
}

export function minimum(values: number[], init = Infinity) {
	let min = init;

	for (const value of values) {
		min = Math.min(min, value);
	}

	return min;
}

export function deepClone<T>(node: T): T {
	return JSON.parse(JSON.stringify(node)) as T;
}
