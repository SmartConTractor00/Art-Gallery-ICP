#!/usr/bin/env bash
# Makes the web versions of a design image. Needs ffmpeg and avifenc.
# Usage, from the frontend folder: bash scripts/make-images.sh <image> <name>
# The files go to src/assets/<name>/<name>-<width>.avif and .webp.
set -euo pipefail

source_image="$1"
name="$2"
out="$(dirname "$0")/../src/assets/$name"
mkdir -p "$out"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for width in 960 1600 2560; do
  png="$tmp/$width.png"
  ffmpeg -v error -i "$source_image" -map_metadata -1 -vf "scale=$width:-2:flags=lanczos" "$png"
  avifenc -q 65 -s 6 -j 4 "$png" "$out/$name-$width.avif" >/dev/null
  ffmpeg -v error -y -i "$png" -c:v libwebp -quality 82 "$out/$name-$width.webp"
done
