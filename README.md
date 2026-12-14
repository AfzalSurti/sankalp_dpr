# Sankalp DPR 2.0

The DPR control system, moved off the browser's own storage and onto a real
server: PostgreSQL, an authenticated API, accounts with roles, and the letter
register as a proper relational module holding the office's existing 1,078
letters.

---

## Putting it on the server

On the server, as a user who can `sudo`:

```bash
git clone https://github.com/AfzalSurti/sankalp_dpr.git /opt/sankalp-dpr
cd /opt/sankalp-dpr
sudo ./deploy.sh --check      # looks around, changes nothing
sudo ./deploy.sh              # installs and starts it
```

`--check` prints what is already running — ports, web server, containers, disk —
so you can see the application will not collide with anything before it touches
the machine.

The install then:

1. installs Docker and nginx if they are missing
2. writes `.env` with a generated database password and signing key
3. starts PostgreSQL and the API, both **bound to 127.0.0.1 only**
4. applies the schema and creates the accounts
5. imports `data/letters.json` — the 7 registers and 1,078 letters
6. adds **one** nginx virtual host for `sankalp-dpr.geoapp.in`
7. gets a Let's Encrypt certificate and turns on the redirect to https

Nothing else on the box is modified. The only shared thing it writes is one
nginx site file; if nginx rejects it, the script stops before reloading, so the
sites already running stay up.

After a `git pull`:

```bash
sudo ./deploy.sh --update
```

### The host name

**`sankalp-dpr.geoapp.in`, with a hyphen.** An underscore is not legal in a host
name: Let's Encrypt will not issue a certificate for `sankalp_dpr.geoapp.in` and
some resolvers reject it outright. The A record should point at `200.234.33.215`.

If DNS has not propagated when you deploy, the certificate step is skipped, the
site runs on plain http, and `COOKIE_SECURE` is set to `false` so people can
still sign in. Once DNS resolves:

```bash
sudo certbot --nginx -d sankalp-dpr.geoapp.in --redirect
sudo sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=true/' /opt/sankalp-dpr/.env
sudo docker compose -f /opt/sankalp-dpr/docker-compose.yml restart api
```

### Accounts

`deploy.sh` writes **`CREDENTIALS.txt`** next to the compose file: one line per
person with their email and first password. One `ADMIN` — the DPR co-admin — and
an `EMPLOYEE` account for each of the 22 people in the team list. Everybody is
asked to choose their own password the first time they sign in.

Hand the passwords out, then delete the file. It is in `.gitignore`, so it never
reaches the repository.

---

## What the roles can do

| | ADMIN / PMO | EMPLOYEE |
|---|---|---|
| Every project tab | yes | no |
| Stage checklist, bills, securities, EOT | yes | no |
| Their own tasks, visits, expenses, profile | yes | yes |
| Letter registers — every letter | yes | no |
| Letters referred to them | yes | yes |

An employee can only act on a letter whose `referredToUserId` is their own, and
that is checked on the server. Hiding it in the browser is not the control.

---

## Layout

```
server/
  prisma/schema.prisma          the database
  prisma/migrations/            applied by `prisma migrate deploy`
  prisma/seed.js                accounts, projects, starting documents
  scripts/import-letters.js     loads the existing register
  src/lib/numbering.js          serial and outward-sequence arithmetic — pure
  src/lib/letterRules.js        reply, action and healing rules — pure
  src/lib/letterService.js      the same rules against the database
  src/routes/{auth,state,letters}.js
  test/                         44 tests, including against the real register
web/
  src/Login.jsx                 sign in, and the first-password change
  src/api.js                    API client and the server-backed store
  src/letters/                  the register and the employee's reply page
  src/dpr/DprApp.jsx            the existing application
deploy.sh                       survey, install, update
data/letters.json               the office's exported register
```

### Why the DPR application was not rewritten

It is some 7,600 lines covering fifteen modules that the office has shaped over
months of use — the checklist, RA bills, securities, EOT, expenses. Rewriting
all of that onto normalised tables would have meant re-deriving months of
decisions, with every chance of quietly changing a number somebody relies on.

Instead it keeps the key/value interface it was written against, and that
interface now writes to Postgres. So it gains real storage, real accounts and
multi-user access without any of its behaviour being touched.

Each document carries a version. If two people save the same section at once,
the second save is refused rather than silently winning, and that person is told
to reload. The letter register — the new module — is fully relational, because it
was built from the schema rather than retrofitted.

Normalising the rest is a later job, one module at a time, and `AppStateRevision`
keeps the last 50 versions of every document in the meantime.

---

## Letter numbering

Two counters run per register, both as a whole number with an optional letter
suffix, so a back-dated letter slots in as `3a` without renumbering anything:

- **serial** — the register's own Sr. No.: `1, 2, 3, 3a, 3b, 4`
- **outward sequence** — outward only: `01, 02, 02a, 03`

An outward number is `{projectNumber}/{projectCode}/{serial}/{sequence}`, for
example `376/GSIR2305R/02/02`. Inward and other letters keep the sender's own
reference, typed in as received.

**Deleting a letter renumbers nothing.** The gap stays, exactly as it would in a
paper register.

`replyOfSerial` is the fact — one serial, or several as `3, 12, 45a` when a letter
answers more than one — and the reply flags are a summary of it. The summary
drifts — a letter is deleted, a link repointed, a row imported with the flags
already wrong — so it is recomputed from the links on read as well as on write.

### What the import preserves

Of 660 outward letters, 563 regenerate exactly from the rule above. The other 97
are not errors and are kept verbatim: 43 in the older `GDR/…/DPR/23-24/…` house
style, some filed under the counterparty's own reference, a few with an uppercase
suffix (`82A`), two with a stray space in the code, and two written in Gujarati.
The number on the paper is the number both sides quote, so the import never
rewrites one.

---

## Running it locally

```bash
# database
docker compose up -d db

# API
cd server
cp ../.env.example .env        # fill in POSTGRES_PASSWORD and JWT_SECRET
export DATABASE_URL="postgresql://sankalp:<password>@localhost:5433/sankalp"
npm install
npx prisma migrate deploy && npx prisma generate
node prisma/seed.js
node scripts/import-letters.js ../data/letters.json
npm run dev                     # :4000

# browser
cd ../web && npm install && npm run dev    # :5173, proxies /api to :4000
```

Tests, which need no database:

```bash
cd server && npm test
```

---

## Operating it

```bash
cd /opt/sankalp-dpr
docker compose logs -f api            # what it is doing
docker compose ps                     # what is running
docker compose restart api            # after an .env change
```

**Backup** — put this in cron:

```bash
docker compose exec -T db pg_dump -U sankalp sankalp | gzip > /opt/sankalp-dpr/backups/$(date +%F).sql.gz
```

**Restore**:

```bash
gunzip -c backups/2026-11-30.sql.gz | docker compose exec -T db psql -U sankalp -d sankalp
```

The admin's Setup tab also has a **Back up** button that downloads every
document as one JSON file.

---

## Notes

**Import and export are CSV**, with a byte-order mark so Excel opens them
directly, including the Gujarati subjects. The buttons are labelled "Excel"
because that is what the office calls the file. A row that cannot be read is
reported with its row number and the rest still import — never all-or-nothing.

**If the server runs Apache rather than nginx**, `deploy.sh` says so and stops
short of touching it. The equivalent vhost is a `ProxyPass` to
`http://127.0.0.1:4010/`.

**Change the `appuser` password.** It was sent over chat while this was being
set up. Deployment uses SSH keys, so nothing here depends on it.
