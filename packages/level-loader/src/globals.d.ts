import { Reactive } from 'vue';
import { LevelLoader } from './LevelLoader';
import { Root } from './levelNodes';

type Severity = 'message' | 'warning' | 'error' | 'misuse';

declare global {
	interface Window {
		_root?: Root;
		_levelLoader?: LevelLoader;
		toast: (
			message: string | Error,
			severity?: Severity,
			persistent?: boolean,
		) => void | {
			remove: () => void;
			message: Reactive<{
				value: string;
				error: Error | null;
				id: number;
				severity: Severity;
			}>;
		};
	}
}
