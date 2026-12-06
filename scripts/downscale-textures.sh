#!/bin/sh

set -euo pipefail

TEXTURES_DIR="packages/level-loader/src/assets/textures"

for file in "$TEXTURES_DIR"/*.png; do
	# check size
	width=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$file")
	height=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$file")

	# downscale 2048x to 512x
	if [ "$width" = "2048" ] && [ "$height" = "2048" ]; then
		echo "Downscaling $(basename "$file") to 512x512"
		tmp="$file.tmp.png"
		if ffmpeg -y -v error -i "$file" -vf scale=512:512:flags=lanczos "$tmp"; then
			mv "$tmp" "$file"
		else
			rm -f "$tmp"
			echo "Failed to downscale $file" >&2
			exit 1
		fi
	else
		echo "Skipping $(basename "$file") (${width}x${height})"
	fi
done
