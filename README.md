# United Stones website

A responsive Next.js App Router website for United Stones, built with JavaScript and plain CSS.

## Run locally

1. Install Node.js 18.18 or later.
2. From this folder, run `npm install`.
3. Run `npm run dev`, then open the local address shown in the terminal.

The phone number and WhatsApp links currently use `+91 00000 00000` / `910000000000`. Replace these placeholders in `app/Home.jsx` when the business details are confirmed. Default home-page images load from Unsplash.

## Media administration

Open /admin or choose Staff sign in in the footer. Set ADMIN_PASSWORD to a long random secret in .env.local or the server environment, then restart the app. Production sign-in uses HTTPS. Changing the password invalidates existing sessions.

Choose the website section, select a file, and publish. Images support JPEG, PNG and WebP up to 15 MiB. Featured Videos accepts MP4 and WebM up to 200 MiB. Publish completed project photos to **Gallery · Completed work**. Publish store inventory to the matching **Store collection** destination for Marble, Granite, Tiles, or Tandoor & Kadappa. Each material has a separate home-page category cover. Portfolio and inventory pages show published photos newest first. Single-image placements use the newest upload. Featured videos appear alongside the existing YouTube video.

Uploads are stored in .united-stones-media under the project root. Set MEDIA_DIRECTORY to a writable persistent directory to keep media across deployments. Use a persistent Node server or mount a shared volume for multiple instances. Configure your host to accept the upload sizes you need and back up that directory.
