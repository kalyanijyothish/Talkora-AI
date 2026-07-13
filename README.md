# Talkora — Your Intelligent Contact Companion

A contact book built with Next.js (App Router) and Neon (serverless
PostgreSQL). Add, view, search, edit, and delete contacts, reach anyone in
one tap via phone call or WhatsApp, and let AI handle your call notes.

## Features
- Phone numbers default to **+91** as you type — clear the field and type `+` for a different country code
- Add / view / edit / delete contacts (full CRUD)
- **Dashboard tab** with a Total Contacts count plus tappable stat cards — Follow Up, Active, No Response, Not Contacted Yet — that expand into the matching list of contacts
- Call a contact via the native dialer (`tel:` link)
- Message a contact on WhatsApp (`wa.me` link)
- Search by name, phone number, email, or notes — including by voice (browser speech recognition)
- Refresh button in the header to reload the app
- Post-call remark popup: choose an outcome (Follow Up / Active / No Response) — only Follow Up needs a note, which you can type or dictate with Groq Whisper transcription
- Full call history per contact, with the ability to delete individual remarks
- Alphabet index rail for quick navigation
- Phone numbers validated and normalized to E.164 (`libphonenumber-js`)

## Tech Stack
- **Framework:** Next.js 14 (App Router, Route Handlers)
- **Database:** Neon (serverless Postgres)
- **ORM:** Prisma
- **Styling:** Tailwind CSS
- **Icons:** lucide-react

## 1. Set up Neon
1. Create a free project at [neon.tech](https://neon.tech).
2. In the Neon dashboard, copy the **pooled connection string** (hostname
   contains `-pooler`).
3. Copy `.env.example` to `.env` and paste it in:
   ```bash
   cp .env.example .env
   ```

## 2. Install dependencies
```bash
npm install
```
This also runs `prisma generate` automatically (via `postinstall`).

## 3. Create the database tables
```bash
npm run db:push
```
This applies `prisma/schema.prisma` to your Neon database (creates the
`contacts` and `call_notes` tables). Use `npm run db:studio` any time to
browse your data in a GUI.

**If you're updating from an earlier version of this project** (before call
remarks existed, or before the Follow Up / No Response outcome field), just
run `npm run db:push` again — it will update the `call_notes` table without
touching your existing contacts.

## 4. Run the app
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000).

## Project Structure
```
prisma/schema.prisma         # Contact model (Neon Postgres)
src/app/page.tsx             # Main UI (list, search, add/edit/delete)
src/app/api/contacts/        # REST API: GET/POST /api/contacts
src/app/api/contacts/[id]/   # REST API: GET/PATCH/DELETE /api/contacts/:id
src/components/              # ContactForm, ContactRow, ConfirmDialog, etc.
src/lib/db.ts                # Prisma client singleton
src/lib/validation.ts        # Input validation + E.164 phone normalization
```

## API Reference

| Method | Route                | Description                       |
|--------|-----------------------|------------------------------------|
| GET    | `/api/contacts`       | List contacts (`?search=` optional) |
| POST   | `/api/contacts`       | Create a contact                   |
| GET    | `/api/contacts/:id`   | Get a single contact               |
| PATCH  | `/api/contacts/:id`   | Update a contact                   |
| DELETE | `/api/contacts/:id`   | Delete a contact                   |
| GET    | `/api/contacts/:id/notes` | List call history for a contact |
| POST   | `/api/contacts/:id/notes` | Save a call remark |
| DELETE | `/api/contacts/:id/notes/:noteId` | Delete a single call remark |
| POST   | `/api/transcribe`     | Transcribe recorded audio via Groq Whisper |

## Deploying
This pairs naturally with **Vercel** + **Neon**:
1. Push this repo to GitHub.
2. Import it into Vercel.
3. Add the `DATABASE_URL` environment variable (the same pooled connection
   string) in the Vercel project settings.
4. Deploy — Vercel runs `npm run build`, which generates the Prisma client.

## Notes
- This is a single-user app in v1 — there's no login. Anyone with the URL
  can see and edit the contacts. Add authentication before deploying it
  somewhere public with sensitive data.
- The Call button uses `tel:`, which opens the visitor's default phone/dialer
  app. On desktop browsers without a registered handler, it may do nothing.
- **Call-remark popup:** the web platform has no API that reports when a
  phone call actually ends. This app approximates it — when you tap Call,
  it remembers that, and when the browser tab regains focus (which normally
  happens right after you hang up and switch back), it shows the remark
  popup. This works well on mobile, where tapping Call backgrounds the tab
  while the native dialer takes over. It's a heuristic, not a guarantee — you
  can always dismiss it with **Skip**.
- **Voice remark transcription** requires `GROQ_API_KEY` in `.env`. Get a
  free key at [console.groq.com/keys](https://console.groq.com/keys).
  Recording uses the browser's microphone (`MediaRecorder`), so it needs
  HTTPS in production (localhost is exempt) and mic permission.
- The WhatsApp button opens `https://wa.me/<number>`, which requires the
  contact's number to be a real WhatsApp account to actually start a chat.
