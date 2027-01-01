#!/bin/sh
# Rebuild styles.min.css after editing styles.css or any file it imports.
set -e
t=.styles.build.css
sed "s#@import url('/#@import url('./#" styles.css > "$t"
npx --yes esbuild@0.25.0 "$t" --bundle --minify --external:https://* --outfile=styles.min.css
rm "$t"
