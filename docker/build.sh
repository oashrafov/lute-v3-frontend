#!/bin/sh
set -e

VERSION=$(node -p "require('./package.json').version")
API_VERSION=$(node -p "require('./openapi/lute.json').info.version")
REPO="oashrafov/lute3-frontend"

echo
echo "Build and push:"
echo
echo $REPO:$VERSION
echo $REPO:latest
echo "(for Lute api $API_VERSION)"
echo

docker build \
  -f docker/Dockerfile \
  --build-arg APP_VERSION=$VERSION \
  --build-arg LUTE_API_VERSION=$API_VERSION \
  --platform linux/amd64,linux/arm64 \
  -t $REPO:$VERSION \
  -t $REPO:latest \
  --push .

echo
echo "Images created and pushed:"
echo
echo $REPO:$VERSION
echo $REPO:latest
echo

