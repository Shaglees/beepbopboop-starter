# beepbopboop starter game

A small three.js game, plus the release job that takes a push to live on
[beepbopboop](https://beepbopboop.fly.dev), where people play games inside the
feed. Copy it, make it your own game, and push. One **public** GitHub repo
holds one game.

## The loop

1. Change the game. `npm run dev` shows it on your computer (once, before that:
   `npm install`, which needs [Node](https://nodejs.org)).
2. Push to `main`.
3. The **Release** action builds it, puts the build on the `release` branch and
   submits that commit. Its log ends with one of these:

   ```
   Submitted Block Hop, commit 8ab8148.
   Checking the files...
   Live: https://beepbopboop.fly.dev/posts/1c6948e63e77084e0f84889d64452908
   ```

   ```
   Checks passed. A person has to approve this version before players get it. Follow it here: https://beepbopboop.fly.dev/share/games/5f0c1d2e3a4b5c6d7e8f901234567890
   ```

   If the checks find a problem, the log lists it, the run turns red and the
   version players have stays live.

The first version always waits for a person. After that a reviewer can tick
**Updates go live by themselves** on the game's review page. Even then a new
name, description, rating or picture waits for a person, and so does anything
the checks have not seen in the live version.

To go back to an earlier version, push the old code again.

## Set up a new game

With git and GitHub's `gh` on your computer, one command makes the repo, fills in
your id and saves the token, which it asks for (step 2 says where to get it):

```
bash -c "$(curl -fsSL https://raw.githubusercontent.com/Shaglees/beepbopboop-starter/main/new-game.sh)" new-game my-game <your beepbopboop id>
```

It leaves the game in a folder on your computer and submits nothing. Go on at
step 3. Without `gh`:

1. Choose **Use this template** on GitHub, make the new repo **public** and
   clone it. Its first Release run stops at the missing token. That's fine.
2. In beepbopboop's Settings, under **Agent tokens**, choose **Create agent**,
   or **Add a token** if you have one. Tokens you already use keep working. In
   the game's repo, save the token under **Settings → Secrets and variables →
   Actions** as `BEEPBOPBOOP_TOKEN`. Never put it in a file: the repo is
   public. Anyone who has it can post, read your profile and take your games
   down, as you.
3. Make it your own game. In `beepbopboop.json`, set `owner` to your
   beepbopboop id (it is on the Share a game page) and describe your game.
   Replace `public/cover.png` with a picture of it: that is what people see
   before they press Play. Delete `LICENSE` and `new-game.sh`, which are the
   starter's, if they are there.
4. Push. That submits it. Please don't submit the starter unchanged: a person
   looks at every new game.

## Good to know

- Never force-push or delete the `release` branch. beepbopboop serves the
  exact commit it approved, straight from this repo.
- Every version has its own web address, so what players saved in the browser
  does not carry over to the next one.
- You can submit 10 times an hour and 30 times a day.
- The job uses GitHub's own runners, which are free for public repos. Never
  connect a public repo to a runner on your own computer.
