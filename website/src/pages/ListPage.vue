<script lang="ts">
import HardestLevelsList from '@/components/HardestLevelsList.vue';
import ListRow from '@/components/ListRow.vue';
import GHLLogoIcon from '@/icons/GHLLogoIcon.vue';
import MapIcon from '@/icons/MapIcon.vue';
import PeopleIcon from '@/icons/PeopleIcon.vue';
import { add_hardest_level_request } from '@/requests/AddHardestLevelRequest';
import { get_hardest_levels_request, ListRowData } from '@/requests/GetHardestLevelsRequest';
import { useUserStore } from '@/stores/user';
import { CustomLevelDetails } from '@grab-tools/network/types';
import { maximum, minimum } from '@grab-tools/shared/utils';
import { mapState } from 'pinia';
import { defineComponent } from 'vue';
import { Metric, metricDict, MetricKey, metricKeys } from './metrics';

interface FeaturedCreator {
	list_key: string;
	title: string;
}

interface MetricSummary {
	user_id: string;
	user_name: string;
	positions: Record<MetricKey, number>;
	metrics: Metric;
	score: number;
	raw: Record<MetricKey, number>;
	position: number;
}

export default defineComponent({
	components: {
		GHLLogoIcon,
		MapIcon,
		PeopleIcon,
		ListRow,
		HardestLevelsList,
	},
	data() {
		return {
			tab: 'maps',
			hardest_levels: [] as ListRowData[],
			featured_creators: [] as FeaturedCreator[],
			all_metrics: [] as MetricSummary[],
			top_metrics: [] as MetricSummary[],
			query: '',
			add_level_id: '',
			add_level_position: '',
			// prettier-ignore
			weights: {
				level_records:      0.7, // 0.70 1.20 0.50 0.80 0.60
				level_finishes:     0.5, // 0.50 0.40 0.30 0.40 0.40
				challenge_finishes: 1.2, // 1.00 0.90 1.00 0.97 1.00
				challenge_records:  2.0, // 2.00 2.50 2.00 2.17 2.00
				featured_records:   0.9, // 0.90 1.60 1.00 1.17 0.95
				sole_finishes:      1.5, // 1.50 2.00 1.25 1.58 1.37
				challenge_created:  0.5, // 0.50 0.40 0.75 0.55 0.62
				unbeaten_created:   1.5, // 1.50 2.20 1.50 1.73 1.50
				hardest_created:    2.0, // 1.00 1.00 2.50 1.50 1.75
				hardest_created_placement: 1.0,
			} as object as Record<MetricKey, number>,
		};
	},
	computed: {
		...mapState(useUserStore, ['is_logged_in', 'grab_id', 'is_list_moderator']),
	},
	created() {
		document.title = 'GRAB Hardest Levels | GRAB Tools';
	},
	mounted() {
		void this.init();
	},
	methods: {
		selectTab(id: string) {
			document.querySelector('.sort-active')?.classList.remove('sort-active');
			document.getElementById(id + '-sort-btn')?.classList.add('sort-active');
			this.tab = id;
		},
		async fetchThen<T = unknown>(filename: string, func: (json: T) => void) {
			const response = await fetch(`${this.$config.STATS_URL}${filename}`);
			if (!response.ok) {
				const error = await response.text();
				window.toast('Failed to load stat: ' + error, 'error');
				return;
			}
			const json = (await response.json()) as T;
			func(json);
		},
		async init() {
			let featured_creators: FeaturedCreator[] = [];
			const metrics: Record<string, Metric> = {};

			const checkMetric = (id: string, username: string | undefined, priority = 1) => {
				for (const featured_creator of featured_creators) {
					if (featured_creator.list_key.split(':')[1] == id) {
						username = featured_creator.title;
					}
				}

				if (!username) {
					priority = 0;
					username = 'Unknown';
				}

				username = username.split(/[,\s]/)[0]!;

				const metric = metrics[id];

				if (metric) {
					if (metric.username_priority < priority) {
						metric.username_priority = priority;
						metric.username = username;
					}
				} else {
					metrics[id] = {
						score: 0,
						maps: 0,
						positions: metricDict(0),
						raw: metricDict(0),
						username: username,
						username_priority: priority,
						// metrics
						...metricDict(0),
					};
				}
			};

			await this.fetchThen('featured_creators', (data) => {
				featured_creators = data as FeaturedCreator[];
			});

			await Promise.all([
				get_hardest_levels_request().then((data) => {
					if (!data) {
						window.toast('Failed to fetch hardest levels list', 'error');
						return;
					}

					this.hardest_levels = data.sort((a, b) => a.position - b.position);

					for (let i = 0; i < Math.min(100, data.length); i++) {
						const { level_id, creators } = data[i]!;

						const identifier = level_id.split(':')[0]!;
						const priority = parseInt(level_id.split(':')[1]!) / 10;

						checkMetric(identifier, creators, priority);

						const metric = metrics[identifier]!;
						metric.hardest_created += 1;
						if (metric.hardest_created_placement === 0) {
							metric.hardest_created_placement = 1 - (i + 1 - 1) * 0.01;
							metric.raw.hardest_created_placement = i + 1;
						}
					}
				}),
				this.fetchThen<Record<string, [number, string]>>('user_finishes', (data) => {
					for (const identifier in data) {
						const username = data[identifier]![1];

						checkMetric(identifier, username);

						metrics[identifier]!.level_finishes += data[identifier]![0];
					}
				}),
				this.fetchThen<Record<string, [number, unknown, string]>>(
					'sorted_leaderboard_records',
					(data) => {
						for (const key in data) {
							const identifier = key.split(':')[0]!;
							const username = data[key]![2];

							checkMetric(identifier, username);

							metrics[identifier]!.level_records += data[key]![0];
						}
					},
				),
				this.fetchThen<CustomLevelDetails[]>('sole_victors', (data) => {
					for (const level of data) {
						if (level.leaderboard.length == 1) {
							const item = level.leaderboard[0]!;

							const identifier = item.user_id;
							const username = item.user_name;
							const priority = item.timestamp;

							checkMetric(identifier, username, priority);

							metrics[identifier]!.sole_finishes += 1;
						}
					}
				}),
				this.fetchThen<CustomLevelDetails[]>('all_verified', (data) => {
					for (const level of data) {
						if (level.unbeaten && !('sole' in level)) {
							const id = level.identifier.split(':')[0]!;
							const username = level.creators?.[0];
							const priority = (level.creation_timestamp ?? 10) / 10;

							checkMetric(id, username, priority);

							metrics[id]!.unbeaten_created += 1;
						}
					}
				}),
				this.fetchThen<CustomLevelDetails[]>('best_of_grab', (data) => {
					for (const level of data) {
						const leaderboard = level.leaderboard;
						const id = level.identifier.split(':')[0]!;
						const username = level.creators?.[0];
						const is_challenge = level.list_key.includes('curated_challenge');

						if (leaderboard.length > 0) {
							const item = leaderboard[0]!;
							const priority = item.timestamp;

							checkMetric(item.user_id, item.user_name, priority);

							if (is_challenge) {
								metrics[item.user_id]!.challenge_records += 1;
							}
							metrics[item.user_id]!.featured_records += 1;
						}

						const priority = parseInt(level.identifier.split(':')[1]!) / 10;
						checkMetric(id, username, priority);

						if (is_challenge) {
							metrics[id]!.challenge_created += 1;

							for (const item of leaderboard) {
								checkMetric(item.user_id, item.user_name, item.timestamp);

								metrics[item.user_id]!.challenge_finishes += 1;
							}
						}
					}
				}),
			]);

			// adjust metrics
			const adjustments: Record<MetricKey, { max: number; min: number }> = metricDict({
				max: 0,
				min: 0,
			});

			for (const key of metricKeys) {
				if (key !== 'hardest_created_placement') {
					// save raw value
					Object.values(metrics).forEach((values) => {
						values.raw[key] = values[key];
					});
					// mon / max
					const vals = Object.values(metrics).map((values) => values[key] || 0);
					adjustments[key] = { max: maximum(vals), min: minimum(vals) };
					// adjust values
					Object.values(metrics).forEach((values) => {
						const { max, min } = adjustments[key];
						const value = values[key];
						// const alpha = 0.7;
						const weight = this.weights[key];
						const t = (value - min) / (max - min);

						// const inverse_power = (1 - Math.pow(1 - t, 0.6)) * weight;
						// const step = t * t * (3 - 2 * t) * weight;
						const power = Math.pow(t, 0.6) * weight;
						// const stepp = t * t * t * (t * (t * 6 - 15) + 10) * weight;

						values[key] = power;

						// values[key] = Math.pow(t, alpha) * weight;
						// values[key] = t * weight;
						// values[key] = Math.pow(t, alpha) * weight;
						// values[key] = Math.sqrt(t) * weight;
						// values[key] = t * t * (3 - 2 * t) * weight;
						// values[key] = t * t * t * (t * (t * 6 - 15) + 10) * weight;
						// values[key] = (Math.log1p(t) / Math.log(2)) * weight;
						// values[key] = (1 - Math.exp(-alpha * t)) * weight;
						// values[key] = (1 - Math.pow(1 - t, alpha)) * weight;
						// values[key] = (t * 0.4 + Math.pow(t, alpha) * 0.6) * weight;
						// values[key] = (0.2 + 0.8 * Math.pow(t, alpha)) * weight;
					});
				}
				// sort by metric and add positions
				// -1 for positions for values of 0
				Object.entries(metrics)
					.sort((a, b) => b[1][key] - a[1][key])
					.forEach(([id], i) => {
						metrics[id]!.positions[key] = metrics[id]![key] == 0 ? -1 : i;
					});
			}

			// accumulate scores
			Object.values(metrics).forEach((values) => {
				metricKeys.forEach((key) => {
					values.score += values[key];
				});
				if (values.hardest_created_placement !== 0) {
					values.score += values.hardest_created_placement;
				}
			});

			// sort by score
			const sorted = Object.entries(metrics).sort((a, b) => {
				return b[1].score - a[1].score;
			});
			this.all_metrics = sorted.map((metric, i) => ({
				user_id: metric[0],
				user_name: metric[1].username,
				positions: metric[1].positions,
				metrics: metric[1],
				score: metric[1].score,
				raw: metric[1].raw,
				position: i + 1,
			}));
			// top 100
			const top_metrics = this.all_metrics.slice(0, 100);
			if (this.is_logged_in && !top_metrics.find((m) => m.user_id === this.grab_id)) {
				const own_metric = this.all_metrics.find((m) => m.user_id === this.grab_id);
				if (own_metric) top_metrics.push(own_metric);
			}
			this.top_metrics = top_metrics;
			this.featured_creators = featured_creators;
		},
		query_user() {
			if (!this.query.length) return;

			if (
				!this.top_metrics.find(
					(m) =>
						m.user_id === this.query ||
						m.user_name.toLowerCase() === this.query.toLowerCase(),
				)
			) {
				const query_metric = this.all_metrics.find(
					(m) =>
						m.user_id === this.query ||
						m.user_name.toLowerCase() === this.query.toLowerCase(),
				);

				if (query_metric) this.top_metrics.push(query_metric);
				else window.toast('Failed to find user', 'misuse');
			}
			requestAnimationFrame(() => {
				const playersList = this.$refs.players as HTMLElement;
				playersList.scrollTo({
					top: playersList.scrollHeight,
					behavior: 'smooth',
				});
			});
			this.query = '';
		},
		async add_level() {
			if (!this.add_level_id.length || !this.add_level_position) return;

			let level_id = this.add_level_id;
			const position = parseInt(this.add_level_position) || 0;
			if (level_id.includes('https')) {
				level_id = level_id.split('level=')[1]!;
			}

			this.add_level_id = '';
			this.add_level_position = '';

			const success = await add_hardest_level_request(level_id, position);

			if (success) window.toast(`Added level`);

			await this.update_levels();
		},
		async update_levels() {
			const list = await get_hardest_levels_request();
			if (!list) {
				window.toast('Failed to fetch hardest levels list', 'error');
				return;
			}

			this.hardest_levels = list.sort((a, b) => a.position - b.position);
		},
		on_expand() {
			(this.$refs.row as (HTMLElement & { expanded: boolean })[]).forEach((row) => {
				row.expanded = false;
			});
		},
	},
});
</script>

<template>
	<main class="list-main">
		<section id="info">
			<GHLLogoIcon class="ghl-icon" />
			<h2>GRAB Hardest Levels List</h2>
		</section>
		<section id="sorters">
			<div class="list-sorting">
				<button
					id="maps-sort-btn"
					class="sort-btn button-sml sort-active"
					@click="selectTab('maps')"
				>
					Maps
					<MapIcon class="sort-icon" />
				</button>
				<button
					id="players-sort-btn"
					class="sort-btn button-sml"
					@click="selectTab('players')"
				>
					Players
					<PeopleIcon class="sort-icon" />
				</button>
			</div>
		</section>
		<section id="list-section">
			<div id="data" class="ghl-list-data">
				<div v-show="tab === 'maps' && is_list_moderator" class="controls">
					<input
						v-model="add_level_id"
						type="text"
						placeholder="Level ID or URL"
						autocapitalize="false"
						autocorrect="false"
						@keyup.enter="add_level"
					/>
					<input
						v-model="add_level_position"
						type="number"
						placeholder="Position"
						@keyup.enter="add_level"
					/>
					<button @click="add_level">Add Level</button>
				</div>
				<HardestLevelsList
					v-show="tab === 'maps'"
					class="LeaderboardOutput"
					:list="hardest_levels"
					@update="update_levels"
				/>
				<div v-show="tab === 'players'" ref="players" class="LeaderboardOutput">
					<ListRow
						v-for="{
							user_id,
							user_name,
							positions,
							metrics,
							score,
							raw,
							position,
						} in top_metrics"
						:key="user_id"
						ref="row"
						:position="position"
						:user_id="user_id"
						:user_name="user_name"
						:positions="positions"
						:metrics="metrics"
						:score="score"
						:raw="raw"
						:weights="weights"
						@expand="on_expand"
					/>
				</div>
				<div v-show="tab === 'players'" class="query-container">
					<input
						v-model="query"
						type="text"
						placeholder="User ID or username"
						autocapitalize="false"
						autocorrect="false"
						@keyup.enter="query_user"
					/>
					<button @click="query_user">Query User</button>
				</div>
			</div>
		</section>
		<section id="list-credit">
			<span>Organised by .index & Luhmao.</span>
			<span>
				Maintained by .index, Thezra, FitArtist, Caziggy, Mrs.Madlord, and luhmao.
			</span>
			<span>
				Assisted by Polaris, BurningAlpaca, Poggggg, littlebeastM8, EBspark, BWLBuck,
				iamaverage8, 13OliviA, and TronisRobot.
			</span>
		</section>
	</main>
</template>

<style scoped>
.ghl-icon {
	width: 50px;
	height: 50px;
	color: #ffdf5b;
}
.sort-icon {
	width: 18px;
	height: 18px;
}
.list-main {
	width: min(800px, 90%);
}
.ghl-list-data,
.LeaderboardOutput {
	width: 100%;
}
#judges {
	margin-inline: auto;
}
.LeaderboardOutput {
	display: flex;
}
#info {
	display: flex;
	flex-direction: row;
	gap: 5px;
	align-items: center;
	justify-content: center;
}
#list-credit {
	display: flex;
	flex-direction: column;
	gap: 5px;
	align-items: center;
	font-size: 12px;
	color: var(--text-color-alt);
}
#sorters {
	padding-bottom: 0;

	.list-sorting {
		display: flex;
		flex-direction: row;
		gap: 5px;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		max-width: 90%;
		margin-inline: auto;

		& > .button-sml {
			gap: 5px;

			&.sort-active {
				background-color: #1b5eb135;
				border: solid 2px #2063b570;
			}
		}
	}
}
.query-container,
.controls {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	gap: 5px;
	margin-inline: 10px;
	padding: 5px;
	background: #2e5d9740;
	border-radius: 5px;
	margin-block: 5px;

	input {
		padding: 5px 10px;
		background: #2e5d9740;
		border-radius: 5px;
		width: 80%;
		color: var(--text-color-default);
	}

	button {
		padding: 5px 10px;
		background: #2e5d9740;
		border-radius: 5px;
		width: 20%;
		min-width: fit-content;
		color: var(--text-color-default);
		cursor: pointer;
	}
}

:global(.ghl-list-data .leaderboard-item) {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}
:global(.ghl-list-data .list-item) {
	display: flex;
	flex-direction: row;
	gap: 5px;
	align-items: center;
	justify-content: space-between;
}
:global(.ghl-list-data .list-item p:first-child) {
	font-size: 18px;
	font-weight: 600;
	color: #2976d4;
	margin-bottom: 0;
}
:global(.ghl-list-data a) {
	font-size: 14px;
	font-weight: 400;
	margin-top: 0;
	color: var(--text-color-default);
}
:global(.ghl-list-data .divider) {
	margin-right: auto;
}
:global(.ghl-list-data .personal) {
	box-shadow: inset 0 0 40px #306a40a0;
	border: 2px solid #1d843aa0;
}
</style>
