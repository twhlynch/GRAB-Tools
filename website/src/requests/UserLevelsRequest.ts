import { FORMAT_VERSION, GRAB_SERVER_URL } from '@/config';
import { LevelDetails } from '@grab-tools/network/types';

export async function user_levels_request(user_id: string) {
	const url = `${GRAB_SERVER_URL}list?user_id=${user_id}&max_format_version=${FORMAT_VERSION}`;

	try {
		const response = await fetch(url);

		if (response.status !== 200) {
			const text = await response.text();
			window.toast(`Error: ${text}`, 'error');
			return null;
		}

		return (await response.json()) as LevelDetails[];
	} catch {
		window.toast(`Error: Failed to load user levels`, 'error');
		return null;
	}
}
