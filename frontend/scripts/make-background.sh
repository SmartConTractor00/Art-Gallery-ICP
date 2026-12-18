#!/usr/bin/env bash
# Makes the web versions of the background image. Needs ffmpeg and avifenc.
# Usage, from the frontend folder: bash scripts/make-background.sh <image>
set -euo pipefail

source_image="$1"
out="$(dirname "$0")/../src/assets/background"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for width in 960 1600 2560; do
  png="$tmp/$width.png"
  ffmpeg -v error -i "$source_image" -map_metadata -1 -vf "scale=$width:-2:flags=lanczos" "$png"
  avifenc -q 65 -s 6 -j 4 "$png" "$out/background-$width.avif" >/dev/null
  ffmpeg -v error -y -i "$png" -c:v libwebp -quality 82 "$out/background-$width.webp"
done
