# Lost and Found

A web app to post lost or found items with a photo, search them, mark them as returned or delete them.
The AI feature reads the photo and fills in the item name and details.

Built with Next.js, React and Tailwind CSS. The AI uses Google Gemini.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and put your Gemini API key in it (get one from Google AI Studio)
3. `npm run dev` and open http://localhost:3000

## Project structure

- `app/` pages (home, post, item details) and API routes
- `components/` Navbar, ItemCard, ItemForm, FormField, Button
- `context/ItemsContext.js` shares items and CRUD functions with all pages
- `lib/` saving items to a file and resizing photos

## Limitations

- No login, so anyone can mark an item as returned or delete it.
- Items are saved in a file. On Vercel they are stored temporarily and can disappear.
