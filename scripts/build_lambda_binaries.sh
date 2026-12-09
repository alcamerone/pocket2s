#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
echo "Building HTTP executable..."
GOOS=linux GOARCH=arm64 go build -o "infrastructure/lambda/http/bootstrap" "./server/exec/functions/http/main.go"

echo "Building WS executable..."
GOOS=linux GOARCH=arm64 go build -o "infrastructure/lambda/ws/bootstrap" "./server/exec/functions/ws/main.go"
