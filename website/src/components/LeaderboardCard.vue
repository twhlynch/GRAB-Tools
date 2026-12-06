<script lang="ts">
import PreviewImagePlaceholderIcon from '@/icons/PreviewImagePlaceholderIcon.vue';
import { CustomLevelDetails } from '@grab-tools/network/types';
import { defineComponent, PropType } from 'vue';

export default defineComponent({
	components: {
		PreviewImagePlaceholderIcon,
	},
	props: {
		data: {
			type: Object as PropType<CustomLevelDetails & { value: string; extra: string }>,
			required: true,
		},
	},
	data() {
		return {
			image_error: false,
		};
	},
	computed: {
		creator_url() {
			const creator_id = this.data.identifier.split(':')[0];
			return `${this.$config.GRAB_USER_URL}${creator_id}`;
		},
		image_url() {
			const image_key = `level_${this.data.identifier.replace(':', '_')}_${this.data.image_iteration}_thumb.png`;
			return `${this.$config.GRAB_IMAGES_URL}${image_key}`;
		},
		level_url() {
			return `${this.$config.GRAB_VIEWER_URL}${this.data.identifier}`;
		},
		creator() {
			return this.data.creators?.[0] ?? '..';
		},
		creators_string() {
			if (!this.data.creators?.length) return '';
			return this.data.creators.join(', ');
		},
	},
	methods: {
		error() {
			this.image_error = true;
		},
	},
});
</script>

<template>
	<div class="leaderboard-item leaderboard-item-card">
		<PreviewImagePlaceholderIcon
			v-if="image_error"
			alt="Template thumbnail"
			title="Thumbnail failed to load"
		/>
		<img v-else :src="image_url" :alt="data.title + '\'s thumbnail'" @error="error" />
		<div class="leaderboard-item-info">
			<a :href="level_url" target="_blank">{{ data.title }}</a
			><br /><span>by </span
			><a :href="creator_url" target="_blank" :title="creators_string">{{ creator }}</a>
		</div>
		<span>{{ data.extra }}</span
		><span>{{ data.value }}</span>
	</div>
</template>

<style scoped></style>
