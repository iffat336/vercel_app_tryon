# Kinetic Editorial

A production-oriented editorial activewear storefront built from the Stitch shopping cart export. The app now includes:

- SQLite-backed persistence in `storage/kinetic.sqlite`
- customer account signup, login, and saved profile data
- admin dashboard with protected inventory and order controls
- cart, checkout, and order history flows
- Stripe Checkout integration when `STRIPE_SECRET_KEY` is configured
- order and welcome email delivery via Resend when `RESEND_API_KEY` is configured
- avatar and photo-based try-on, plus AI try-on when `OPENAI_API_KEY` is configured

## Local Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000`.

## Environment

Copy `.env.example` to `.env` and fill in any providers you want to enable:

- `STRIPE_SECRET_KEY` enables live Stripe Checkout
- `RESEND_API_KEY` enables live email delivery
- `OPENAI_API_KEY` enables AI virtual try-on generation

Without those keys, the app still works locally with:

- local checkout completion
- logged email events in the database
- non-AI photo try-on fallback

## Production Build

```bash
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

## Docker

```bash
docker compose up --build
```

The `storage` directory is mounted so database changes persist across container restarts.

## Key Routes

- `/` storefront landing page
- `/shop` collection page
- `/cart` session-aware shopping cart
- `/checkout` checkout and Stripe redirect entry
- `/account` customer account area
- `/admin` admin dashboard
- `/try-on/[slug]` try-on studio
