#!/bin/sh
# Converts original photos into web-ready images for the site.
#
#   1. Put the original photos (JPG/PNG/HEIC) in ./originals/
#   2. Run:  ./scripts/process-images.sh          (use DOCKER=docker.exe on WSL without integration)
#   3. Copy the printed entries into frontend/src/content/images.js and write the alt text.
#
# Each photo becomes  frontend/public/images/<name>-800.webp  and  <name>-1600.webp :
# rotated correctly, resized, compressed, with EXIF/GPS metadata removed.
# Runs ImageMagick inside Docker, so nothing needs to be installed locally.
set -e
DOCKER=${DOCKER:-docker}
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/originals"
OUT="$ROOT/frontend/public/images"
mkdir -p "$OUT"

cd "$SRC"
ls | grep -iE '\.(jpe?g|png|heic|webp|tiff?)$' > /dev/null || { echo "No images found in $SRC"; exit 1; }

tar cf - $(ls | grep -iE '\.(jpe?g|png|heic|webp|tiff?)$') | $DOCKER run --rm -i alpine:3.20 sh -c '
  apk add -q imagemagick imagemagick-jpeg imagemagick-webp imagemagick-heic >/dev/null 2>&1
  mkdir /w /out && cd /w && tar xf -
  for f in *; do
    name=$(echo "${f%.*}" | tr "A-Z" "a-z" | sed -e "s/[^a-z0-9]\{1,\}/-/g" -e "s/^-//" -e "s/-$//")
    magick "$f" -auto-orient -strip -resize "1600x>" -quality 80 "/out/$name-1600.webp"
    magick "$f" -auto-orient -strip -resize "800x>"  -quality 78 "/out/$name-800.webp"
    size=$(magick identify -format "%w %h" "/out/$name-1600.webp")
    echo "$name $size" >&2
  done
  cd /out && tar cf - .
' 2> "$OUT/.last-run.txt" | tar xf - -C "$OUT"

echo "Done. Paste these into frontend/src/content/images.js and fill in the alt text:"
echo
grep -E '^[a-z0-9-]+ [0-9]+ [0-9]+$' "$OUT/.last-run.txt" | while read name w h; do
  echo "export const $(echo "$name" | sed -E 's/-([a-z0-9])/\U\1/g') = {"
  echo "  name: '$name', small: 800, large: 1600, width: $w, height: $h,"
  echo "  alt: 'TODO: describe what the photo shows',"
  echo "};"
done
rm -f "$OUT/.last-run.txt"
