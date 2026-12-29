# Dad's Workouts

A small website with three sessions: Upper, Lower, and Freestyle.

## Put it online (free)

1. Sign in at github.com (a free account is fine).
2. Create a new **public** repository, for example `dads-workouts`.
3. Choose "uploading an existing file" and drag in every file from this folder.
4. Commit, then go to Settings > Pages. Under "Branch" pick `main` and `/ (root)`, then Save.
5. After a minute or two the site is at `https://YOUR-USERNAME.github.io/dads-workouts/`.

The site is public, so leave out surnames and health details.

## Change a workout

Open `workouts.js` on GitHub, click the pencil, edit, and commit.
The site updates within a few minutes. Instructions are at the top of that file.

You can link straight to a session: add `#upper`, `#lower` or `#freestyle` to the address.

## Send a new plan

In `workouts.js`, change the exercises, then change `PLAN` near the top: give it a new name and a short message.
Dad sees the message once, the next time he opens the app with internet.
`WEEKLY_GOAL` sets how many workouts to aim for. Add `setup: "Seat on 4"` to any option to show machine settings.
Remember the site is public, so keep messages free of health details.

## No signal

After one visit with internet, the app opens without it. It picks up changes the next time there is a connection.

## History

Tapping "Done" saves what was done in that phone's browser only. Nothing is sent online.
The home page suggests whichever workout was done longest ago. "Send to family" shares a summary.
Clearing the browser's data, or changing phones, clears the history.
