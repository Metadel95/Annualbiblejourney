# Bible Journey 2027

## Put it online
1. Create a GitHub repo and upload everything in this folder (including `api/`).
2. In Vercel, choose **Add New > Project** and import the repo. Framework: **Other**.
3. In the project's **Storage** tab, add **Upstash Redis** and connect it.
4. On your computer run `npx web-push generate-vapid-keys`.
5. In **Settings > Environment Variables** add:
   - `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`: from step 4
   - `CRON_SECRET`: any long random text
   - `SITE_URL`: your site address, starting with https://
6. Redeploy.

## Test it
Open the site on your phone (iPhone: Share > Add to Home Screen, then open it from there). Turn on a reminder. Then in Vercel's cron jobs settings, run that job by hand.

Never commit the private key or the secret to GitHub.
