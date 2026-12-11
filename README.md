# Business Review Flow

An internal Hindi-first agency tool for onboarding local businesses, managing their Google review QR codes, and helping customers write their own reviews. This is a single-agency application for Admin and Sales staff, not a public multi-tenant SaaS.

## Requirements

- Node.js 20 or newer
- MongoDB locally or a MongoDB Atlas connection string
- A Gemini API key only if AI-assisted drafts are wanted; local drafts work without it

## Local setup

1. Install dependencies from this directory:

   ```powershell
   npm install
   Copy-Item .env.example backend\.env
   ```

2. Edit `backend\.env`. Set `DATABASE_URL` to a reachable MongoDB database and replace `JWT_SECRET` with a private random string of at least 32 characters. Keep this file private and out of source control. For example, generate a secret in PowerShell with:

   ```powershell
   $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
   $bytes = New-Object byte[] 48
   $rng.GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   $rng.Dispose()
   ```

   Set `GEMINI_API_KEY` if AI-generated drafts are desired. `FRONTEND_URL` must be the exact origin serving the frontend.

3. Create the first internal account. Run this in the same PowerShell window, filling in private values locally:

   ```powershell
   $env:USER_NAME = "Agency Admin"
   $env:USER_EMAIL = "admin@example.com"
   $env:USER_PASSWORD = "123456789123"
   $env:USER_ROLE = "admin"
   npm run create-user
   ```

   Use `USER_ROLE=sales` for Sales accounts. There is intentionally no public signup route. Clear the temporary environment variables when finished:

   ```powershell
   Remove-Item Env:USER_NAME, Env:USER_EMAIL, Env:USER_PASSWORD, Env:USER_ROLE
   ```

4. Start the frontend and API:

   ```powershell
   npm run dev
   ```

   Open `http://127.0.0.1:5173`. The API listens at `http://127.0.0.1:4000` by default. To run tests and build the frontend, use `npm test` and `npm run build`.

## Configuration

`backend/.env` is loaded by the backend and user-provisioning script. The tracked `.env.example` lists the settings:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `4000` |
| `HOST` | Bind address; defaults to `127.0.0.1` in development and `0.0.0.0` in production |
| `DATABASE_URL` | MongoDB connection string |
| `JWT_SECRET` | Private signing secret, at least 32 characters |
| `GEMINI_API_KEY` | Optional key for Gemini draft generation |
| `FRONTEND_URL` | Exact frontend origin allowed by CORS |
| `TRUST_PROXY` | Set to `1` only when deployed behind a trusted single reverse proxy |

Use HTTPS in production, a managed/secured MongoDB deployment, a unique secret, and the correct `FRONTEND_URL`. Do not expose the MongoDB connection string, JWT secret, Gemini key, or internal user passwords in client-side configuration.

## Data model

- **User:** internal name, unique email, bcrypt password hash, and `admin` or `sales` role.
- **Shop:** business name, primary category, city/area, official Google review URL, keywords/highlights, logo URL, unique QR slug, active status, creator, and scan/draft counters.
- **FeedbackLog:** shop reference, event type, selected tags, and draft count only. It never stores review text or direct customer identifiers, and MongoDB expires records after 90 days.

## Routes and permissions

- `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me` handle internal sessions with an HTTP-only cookie.
- Shop listing, creation, and editing require an authenticated internal account. Shop deletion requires the `admin` role.
- `GET /r/:slug` and `GET /api/public/shops/:slug` are public QR/customer routes.
- `POST /api/reviews/generate` is public and rate-limited; selected tags must come from the shop's configured keywords or the allowed experience tags.

## Customer and review policy

The customer landing page offers the official Google review link whether feedback is positive, mixed, or negative. Critical tags are retained in draft generation. Drafts are optional, editable suggestions based on the customer's selected experience tags; customers choose whether and what to submit. The app never gates negative reviews, requests Google credentials, or automatically posts reviews.

## Production notes

The API will not start until MongoDB is reachable and `JWT_SECRET` is configured. Configure the database, environment variables, HTTPS reverse proxy, firewall, backups, and monitoring before deployment. Review MongoDB's TTL index behavior when setting operational retention expectations; TTL cleanup is asynchronous.
