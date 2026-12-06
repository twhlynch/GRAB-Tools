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

export function json_parse<T>(text: string): T | null {
	try {
		return JSON.parse(text) as T;
	} catch (e) {
		if (e instanceof Error) {
			console.error('Invalid JSON: ' + e.message);
		}
		return null;
	}
}
