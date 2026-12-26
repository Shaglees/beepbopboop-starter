#!/bin/bash
# Copies the beepbopboop starter game into a new folder here and into a public
# GitHub repo of your own. Nothing is submitted until you change it and push.
# It needs git and GitHub's gh:
#   bash -c "$(curl -fsSL https://raw.githubusercontent.com/Shaglees/beepbopboop-starter/main/new-game.sh)" new-game my-game <your beepbopboop id>
# It asks for an agent token (beepbopboop, Settings, Agent tokens) and saves it
# as the repo's secret. Nothing is made before that.
set -euo pipefail

name="${1:-}"
owner="${2:-}"
starter="${STARTER_URL:-https://github.com/Shaglees/beepbopboop-starter/archive/refs/heads/main.tar.gz}"
stop() {
  echo "Stopped: $1" >&2
  exit 1
}
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || stop "the first word has to be a repo name, like my-game."
[[ "$owner" =~ ^[0-9a-f]{32}$ ]] || stop "the second word has to be your beepbopboop id (it is on /share)."

[ ! -e "$name" ] || stop "there is already a $name here."
command -v gh >/dev/null || stop "install GitHub's gh first: https://cli.github.com"
login="$(gh api user -q .login)" || stop "sign in to GitHub first: gh auth login"
repo="$login/$name"
if gh api "repos/$repo" >/dev/null 2>&1; then
  stop "https://github.com/$repo already exists."
fi
# GitHub lets a sign-in push a workflow only with this permission.
if ! gh auth status 2>&1 | grep -q workflow; then
  echo "GitHub needs your OK to push the release job. Follow the steps it shows."
  gh auth refresh -h github.com -s workflow
fi

printf 'Paste the agent token, then press Enter (it stays hidden): ' > /dev/tty
IFS= read -rs token < /dev/tty
echo > /dev/tty
token="$(printf %s "$token" | tr -d '[:space:]')"
[ -n "$token" ] || stop "no token. Nothing was made."

tgz="$(mktemp)"
curl -fsSL "$starter" -o "$tgz" || stop "couldn't download the starter. Nothing was made."
trap 'echo "That stopped halfway. Delete the folder $name, and https://github.com/$repo if it is there, then run this again." >&2' ERR
mkdir "$name"
tar -xzf "$tgz" -C "$name" --strip-components 1
rm "$tgz"
cd "$name"
rm -f new-game.sh LICENSE # the starter's own
perl -pi -e "s/0123456789abcdef0123456789abcdef/$owner/" beepbopboop.json
grep -q "$owner" beepbopboop.json

git init -q
git symbolic-ref HEAD refs/heads/main
# This folder's git signs in with gh, and the no-reply address keeps your email
# out of a public repo.
git config credential.helper ''
git config --add credential.helper '!gh auth git-credential'
git config user.name "$login"
git config user.email "$login@users.noreply.github.com"
git add -A
# GitHub starts no release job for a commit that says [skip ci].
git -c commit.gpgsign=false commit -qm "Start from the beepbopboop starter [skip ci]"

gh repo create "$repo" --public --description "A game for beepbopboop" >/dev/null
printf %s "$token" | gh secret set BEEPBOPBOOP_TOKEN -R "$repo"
git remote add origin "https://github.com/$repo.git"
git push -q -u origin main
echo "Your game is in the folder $name and at https://github.com/$repo"
echo "Make it yours, commit and push. The push submits it."
