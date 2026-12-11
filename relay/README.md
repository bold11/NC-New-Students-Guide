# Live bus relay

Niagara Transit publishes live bus positions and arrival times (GTFS-Realtime) at
`http://whereis.yourbus.com/gtfsrt/`. Browsers can't read that from the https site: the feed is
plain http and doesn't give other websites permission to read it. This small Cloudflare Worker
fetches it, turns it into one small JSON file, keeps it for 15 seconds, and serves it over https.

- Cost: free (Cloudflare's free plan includes 100,000 requests a day; the site asks once every
  20 seconds per open bus page, and only while the page is on screen).
- Privacy: it stores and logs nothing about students. Only the bus data passes through.

## Deploy (once)

1. In this folder, sign in to Cloudflare (it opens your browser; you can make a free account there):

   ```
   npx wrangler login
   ```

2. Deploy:

   ```
   npx wrangler deploy
   ```

   Wrangler prints the address, for example `https://first-steps-bus.<your-name>.workers.dev`.

3. Turn live buses on in the site:
   - `js/config.js`: set `liveBusUrl` to that address plus `/live`.
   - `index.html`: add the address (without `/live`) to `connect-src` in the
     Content-Security-Policy line, for example `connect-src 'self' https://first-steps-bus.<your-name>.workers.dev`.
   - Raise `VERSION` in `sw.js`, then commit and push.

## Test on your computer

```
node tools/dev-relay.mjs
```

Then open http://127.0.0.1:8787/index.html?live=/live#/around

## If the feed moves

Change `FEED` at the top of `worker.js` and deploy again. The timetable script
(`tools/build-transit.mjs`) downloads the schedule from the same server.
