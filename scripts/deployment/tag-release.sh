#!/usr/bin/env bash
# Creates an annotated release tag after the version is bumped in CHANGELOG.md.
set -euo pipefail
VERSION="${1:?usage: tag-release.sh <version, e.g. 0.2.0>}"

if ! grep -q "## \[${VERSION}\]" CHANGELOG.md; then
  echo "error: CHANGELOG.md has no '## [${VERSION}]' section" >&2
  exit 1
fi

git tag -a "v${VERSION}" -m "Release v${VERSION}"
echo "tagged v${VERSION}; push with: git push origin v${VERSION}"
