# Photo storage setup, simple steps (Cloudflare R2)

The short version of the API guide `turaco-ventures-api/docs/reference/storage-setup.md`
(the full guide explains the why). Done once, about 20 minutes.

You end with six settings for the API, and one address to give the agent for the website.

| Setting                     | What it is                                | Looks like                                 |
| --------------------------- | ----------------------------------------- | ------------------------------------------ |
| `STORAGE_ENDPOINT`          | The R2 address of your Cloudflare account | `https://1a2b3c….r2.cloudflarestorage.com` |
| `STORAGE_REGION`            | Always `auto`                             | `auto`                                     |
| `STORAGE_BUCKET`            | The bucket (photo folder) name            | `turaco-images-dev`                        |
| `STORAGE_ACCESS_KEY_ID`     | Like a username                           | 32 characters                              |
| `STORAGE_SECRET_ACCESS_KEY` | Like a password. **Secret, shown once**   | 64 characters                              |
| `STORAGE_PUBLIC_URL`        | Where the website loads photos from       | `https://pub-1234abcd.r2.dev`              |

Keep a notepad open and paste each value as you get it. Never send the secret key to anyone, the agent included.

---

## Step 1. Turn on R2

1. Sign in at <https://dash.cloudflare.com> with the account that already holds the "Turaco Website" Turnstile widget
   (the spam check on the quote and contact forms). Use the same account; R2 lives next to Turnstile.
2. Left menu → **R2 Object Storage** → **Get started**. There is only one plan: the page shows "Total Due Now $0.00"
   and the free monthly amounts. Click **Add R2 subscription to my account**.
3. It may ask for a card. You pay nothing unless you go over 10 GB of photos (about 10,000 photos).

## Step 2. Make two buckets

1. **Create bucket** → name `turaco-images-dev` → Location **Automatic** → Storage class **Standard** → **Create bucket**.
2. Again with the name `turaco-images` (this one is for the live site).

Dev is for your computer, so testing never touches real photos.

## Step 3. Get the public address (`STORAGE_PUBLIC_URL`)

For each bucket:

1. Open the bucket → **Settings** → **Public Development URL** (older screens: "R2.dev subdomain") → **Enable** → type `allow`.
2. Copy the address it shows, for example `https://pub-1234abcd.r2.dev` (no slash at the end).

Write down which address belongs to which bucket. **Send the dev address to the agent**: it goes in the website's
`IMAGE_HOSTS` (spec M3-01, Q5). It is not secret: every photo on the website shows it.

## Step 4. Allow uploads from the website (CORS)

1. Open `turaco-images-dev` → **Settings** → **CORS Policy** → **Add CORS policy**, paste this, **Save**:

   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000"],
       "AllowedMethods": ["PUT"],
       "AllowedHeaders": ["Content-Type"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

2. Do the same on `turaco-images`, but with `"AllowedOrigins": ["https://turacoventures.vercel.app"]`.

## Step 5. Make the keys (one pair per bucket)

1. R2 Object Storage overview → **Manage API tokens** → **Create API token** (Account API token).
2. Name `turaco-api development`, Permissions **Object Read & Write**, **Apply to specific buckets only** →
   `turaco-images-dev`, TTL **Forever**, IP filter empty → **Create API Token**.
3. The next page shows three things. Copy all three now (the secret is never shown again):
   - **Access Key ID** → `STORAGE_ACCESS_KEY_ID`
   - **Secret Access Key** → `STORAGE_SECRET_ACCESS_KEY`
   - **S3 endpoint** `https://<account id>.r2.cloudflarestorage.com` → `STORAGE_ENDPOINT` (stop before any bucket name)
4. Repeat with the name `turaco-api production` and the bucket `turaco-images`.

## Step 6. Put the settings in the API on your computer

Open `turaco-ventures-api/.env` yourself (the agent never reads it) and fill all six with the **dev** values:

```dotenv
STORAGE_ENDPOINT="https://<account id>.r2.cloudflarestorage.com"
STORAGE_REGION="auto"
STORAGE_BUCKET="turaco-images-dev"
STORAGE_ACCESS_KEY_ID="<development Access Key ID>"
STORAGE_SECRET_ACCESS_KEY="<development Secret Access Key>"
STORAGE_PUBLIC_URL="https://pub-<dev id>.r2.dev"
```

All six or none. With some missing, the API will not start and names the missing ones. With none, it starts but
photo uploads say "Uploads are not set up yet".

## Step 7. Put the settings in Render (live API)

Render → service `turaco-api` → **Environment** → add these with the **production** values → **Save changes**:

| Key                         | Value                                      |
| --------------------------- | ------------------------------------------ |
| `STORAGE_ENDPOINT`          | the S3 endpoint (same as dev)              |
| `STORAGE_BUCKET`            | `turaco-images`                            |
| `STORAGE_ACCESS_KEY_ID`     | the production Access Key ID               |
| `STORAGE_SECRET_ACCESS_KEY` | the production Secret Access Key           |
| `STORAGE_PUBLIC_URL`        | the `turaco-images` address from step 3    |

`STORAGE_REGION` is already `auto` in `render.yaml`. Important: the live API refuses to start without these. If the
upload code is already on the API's `main`, recent Render deploys may have failed (the older version keeps running);
check Render → **Events**, and redeploy after saving.

## Step 8. Check it works on your computer

1. In the API repo run `npm run start:dev`. Sign in on the website as operations or super admin.
2. Open <http://localhost:4000/api/docs> → **Admin Uploads** → `POST /admin/uploads/presign` → **Try it out**. Send
   (use a real photo's size in bytes: right-click the file → Properties → "Size"):

   ```json
   { "purpose": "trip", "contentType": "image/jpeg", "sizeBytes": 812000 }
   ```

3. Within 5 minutes, in PowerShell (type `curl.exe`, not `curl`):

   ```powershell
   curl.exe -X PUT -H "Content-Type: image/jpeg" --data-binary "@C:\path\to\photo.jpg" "<uploadUrl from the answer>"
   ```

   No output means it worked. `SignatureDoesNotMatch` means the size or type differs from step 2.

4. Open `fileUrl` from the answer in the browser: the photo shows. In Cloudflare, `turaco-images-dev` → **Objects**
   lists it.

## Done: what to send the agent

Only the dev public address, for example `https://pub-1234abcd.r2.dev`. Nothing else: the keys stay in `.env` and Render.

## If something goes wrong

| You see                                     | Fix                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------- |
| `503` / "Uploads are not set up yet"        | The six settings are not in `.env`; fill them and restart the API   |
| API will not start, names missing settings  | Some of the six are empty; fill all six                             |
| Upload blocked in the browser (CORS error)  | Step 4 on the right bucket, origin with no slash at the end         |
| A key leaked                                | Delete that token under Manage API tokens, then repeat step 5       |
