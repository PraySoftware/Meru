#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
pnpm exec vite build
assets=.run/site/public/assets
mkdir -p "$assets"
for dir in css js .vite; do
  mkdir -p "$assets/$dir"
  cp -R "public/assets/$dir/." "$assets/$dir/"
done
ln -sfn "$PWD/meru/templates" .run/site/templates
ln -sfn "$PWD/meru/public/assets/img" "$assets/img"
ln -sfn "$PWD/meru/public/assets/nanorp" "$assets/nanorp"
for file in css/meru.css js/meru.js js/meru-preview.js; do
  ln -sfn "$PWD/meru/public/assets/$file" "$assets/$file"
done
