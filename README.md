# Phishing Awareness Research Platform

A consent-based training simulation. It is **not** an Instagram clone and never collects, stores, or transmits passwords.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Set an admin key:
   - macOS/Linux: `export RESEARCH_ADMIN_KEY='use-a-long-random-secret'`
   - Windows PowerShell: `$env:RESEARCH_ADMIN_KEY='use-a-long-random-secret'`
4. Run `npm start`.
5. Open `http://localhost:3000/admin.html`.
6. Enter the admin key and select **Create participant link**.
7. Share the generated `/p/<token>` link with consenting participants.

## Data collected
- Visit timestamp
- Consent event
- Simulated form-submission event
- Random participant token
- Coarse browser category (mobile/desktop/other)

No IP address, precise location, name, email, username, or password is stored. The optional study-code field is intentionally not transmitted or stored.

## Before real-world deployment
- Use HTTPS.
- Restrict dashboard access and use a strong secret.
- Add an appropriate privacy notice, ethics approval where required, retention/deletion schedule, and participant debrief.
- Host on a service you control. Do not deploy this as an impersonation of Instagram or another service.
- This starter stores events in a local JSON file and is intended for a small controlled pilot, not production-scale research.
