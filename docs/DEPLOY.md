# Putting Orrin online (Render)

1. Sign in at render.com with GitHub and choose **New → Web Service**. Pick the `orrin-space` repo and the branch to run.
2. Settings: Runtime **Node**, Build command `npm install` (there is nothing to install), Start command `npm start`. The instance type needs to be a paid one (Starter) so the disk in step 4 is available and the server doesn't sleep.
3. Environment variables:
   - `PLAYERS` = `dave:KITE:<long random token>,dan:<SHIP NAME>:<long random token>`
   - `STATE_FILE` = `/data/state.json`
   - `DEADLINE_HOURS` = `12`
4. **Disks → Add disk**, mount path `/data`, 1 GB. Without it the galaxy resets on every redeploy.
5. Deploy. Each player's link is `https://<your-service>.onrender.com/?p=<their token>`. Send each link privately.
6. Optional: **Settings → Custom domains**, add e.g. `space.ailoveit.eu`, and add the CNAME record Render shows you at your DNS provider.

Make a token with `python3 -c "import secrets;print(secrets.token_urlsafe(18))"`, or any 20+ random letters and digits.
To add a player later, add an entry to `PLAYERS` and redeploy. Existing players keep their ships.
