# Lost and Found

Post lost or found items with a photo, search them, and mark them as returned.

Built with Next.js (App Router), React and Tailwind CSS.

## Run locally

    npm install
    npm run dev

Open http://localhost:3000

## How it works

- `app/page.js`: form, photo resizing, search and item cards
- `app/api/items/route.js`: GET, POST and PATCH API
- `lib/store.js`: saves data to `data/items.json`

## Limitations

- No login, so anyone can mark an item as returned.
- Contact details are visible to everyone.
- File storage needs a server with a persistent disk. It will not work on Vercel; use a database and image storage there.
