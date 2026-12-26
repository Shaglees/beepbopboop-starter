#!/usr/bin/env bash
# Commits beepbopboop.json and the built files to the `release` branch.
# Always a new commit on top, never a force-push: beepbopboop serves the exact
# commit it approved, so an old one has to stay in the repo.
set -euo pipefail

source_sha="$(git rev-parse --short HEAD)"
out="$(mktemp -d)"
trap 'git worktree remove --force "$out" 2>/dev/null || true' EXIT

if git fetch --quiet --depth 1 origin release 2>/dev/null; then
  git worktree add --quiet --detach "$out" FETCH_HEAD
else
  git worktree add --quiet --detach "$out"
  git -C "$out" checkout --quiet --orphan release-first
fi

git -C "$out" rm -rfq --ignore-unmatch .
cp beepbopboop.json "$out/"
cp -R dist "$out/dist"
git -C "$out" add --all --force
if git -C "$out" diff --cached --quiet; then
  echo "The build is the same as the last one."
  exit 0
fi
git -C "$out" -c user.name="github-actions[bot]" \
  -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit --quiet -m "Build of $source_sha"
git -C "$out" push --quiet origin HEAD:refs/heads/release
echo "Pushed the build of $source_sha to the release branch."
