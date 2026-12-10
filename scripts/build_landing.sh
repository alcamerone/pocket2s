#!/usr/bin/env bash
# Builds the landing page into landing/build with production URLs injected.
# Usage: APP_URL=https://... API_URL=https://... ./build_landing.sh
set -euo pipefail

: "${APP_URL:?set APP_URL to where the game client is served}"
: "${API_URL:?set API_URL to the backend HTTP API}"

for url in "$APP_URL" "$API_URL"; do
	if [[ ! $url =~ ^https?://[A-Za-z0-9._:/-]+$ ]]; then
		echo "Invalid URL: $url" >&2
		exit 1
	fi
done

cd "$(dirname "$0")/../landing"
rm -rf build
mkdir build
cp index.html style.css main.js manifest.json robots.txt ./*.png ./*.jpg build/
cp -R fonts build/

cat > build/config.js <<CONFIG
const config = {
	appUrl: "${APP_URL%/}",
	apiUrl: "${API_URL%/}"
};
CONFIG

echo "Done: output available in landing/build."
