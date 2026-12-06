import { markRaw, type Raw } from 'vue';

declare const StrictRawSymbol: unique symbol;

export type StrictRaw<T extends object> = Raw<T> & {
	[StrictRawSymbol]: true;
};

export function markRawStrict<T extends object>(value: T): StrictRaw<T> {
	return markRaw(value) as StrictRaw<T>;
}
