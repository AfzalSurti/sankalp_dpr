#!/usr/bin/env bash
#
# Sankalp DPR 2.0 — put it on the server.
#
#   ./deploy.sh --check     look at the machine and change nothing
#   ./deploy.sh             install and start it
#   ./deploy.sh --update    rebuild and restart after a git pull
#
# Written to leave whatever already runs on this box alone: the database and
# the API listen on the loopback address only, and the site is added to the
# web server that is already there as one more virtual host.
#
set -euo pipefail

cd "$(dirname "$0")"
HERE="$(pwd)"
MODE="${1:-install}"

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
die()  { printf '  \033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

APP_HOST="${APP_HOST:-sankalp-dpr.geoapp.in}"
[ -f .env ] && APP_HOST="$(grep -E '^APP_HOST=' .env | cut -d= -f2- || echo "$APP_HOST")"

# ───────────────────────────── look around ─────────────────────────────

survey() {
  bold "What is already on this machine"
  echo "  host     : $(hostname)"
  echo "  os       : $(. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME" || uname -sr)"
  echo "  uptime   :$( (uptime -p 2>/dev/null || true) | sed 's/^up//' )"
  echo "  memory   : $( (free -h 2>/dev/null || true) | awk '/^Mem:/{print $3" used of "$2}')"
  echo "  disk     : $(df -h / | awk 'NR==2{print $3" used of "$2" ("$5" full), "$4" free"}')"

  echo
  bold "Ports already listening"
  { ss -lntp 2>/dev/null || netstat -lntp 2>/dev/null || true; } \
    | awk 'NR>1{print "  "$4"  "$NF}' | sort -u | head -25 || true
  command -v ss >/dev/null 2>&1 || command -v netstat >/dev/null 2>&1 \
    || echo "  (neither ss nor netstat is installed)"

  echo
  bold "Web server"
  if command -v nginx >/dev/null 2>&1; then
    ok "nginx $(nginx -v 2>&1 | sed 's/.*\///')"
    echo "  sites enabled:"
    ls /etc/nginx/sites-enabled/ 2>/dev/null | sed 's/^/    /' || true
  elif command -v apache2 >/dev/null 2>&1 || command -v httpd >/dev/null 2>&1; then
    warn "Apache is installed, not nginx — see the note at the end of the README"
  else
    warn "no web server found; this script can install nginx"
  fi

  echo
  bold "Docker"
  if command -v docker >/dev/null 2>&1; then
    ok "docker $(docker --version | awk '{print $3}' | tr -d ,)"
    if docker compose version >/dev/null 2>&1; then ok "docker compose available"; else warn "the compose plugin is missing"; fi
    local running; running="$( (docker ps --format '{{.Names}} ({{.Image}})' 2>/dev/null || true) | sed 's/^/    /' )"
    if [ -n "$running" ]; then echo "  containers already running:"; echo "$running"; else echo "  no containers running"; fi
  else
    warn "docker is not installed; this script can install it"
  fi

  echo
  bold "This application"
  if docker ps -a --format '{{.Names}}' 2>/dev/null | grep -q '^sankalp-'; then
    docker ps -a --filter 'name=sankalp-' --format '    {{.Names}}  {{.Status}}' || true
  else
    echo "    not installed yet"
  fi

  echo
  bold "Ports this will take"
  if [ -f .env ]; then
    echo "    database $(grep -E '^DB_PORT=' .env | cut -d= -f2), API $(grep -E '^API_PORT=' .env | cut -d= -f2) — both on 127.0.0.1 only"
  else
    echo "    database $(pick_port 5433), API $(pick_port 4010) — both on 127.0.0.1 only"
  fi

  echo
  bold "DNS"
  local ip; ip="$( (getent hosts "$APP_HOST" || true) | awk '{print $1}' | head -1 )"
  if [ -n "$ip" ]; then ok "$APP_HOST resolves to $ip"
  else warn "$APP_HOST does not resolve yet — add the A record and wait a few minutes"; fi
  case "$APP_HOST" in
    *_*) die "$APP_HOST contains an underscore. Hostnames may not; no certificate can be issued for it. Use a hyphen." ;;
  esac
}

# ───────────────────────────── prerequisites ─────────────────────────────

need_root() { [ "$(id -u)" -eq 0 ] || die "run this with sudo: sudo ./deploy.sh"; }

# True when nothing is listening on the port, on any address.
port_free() {
  local p="$1"
  if command -v ss >/dev/null 2>&1; then
    ! ss -lnt 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${p}$"
  elif command -v netstat >/dev/null 2>&1; then
    ! netstat -lnt 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${p}$"
  else
    ! (exec 3<>"/dev/tcp/127.0.0.1/${p}") 2>/dev/null
  fi
}

# The first free port at or after the one asked for. A server that has been
# running for years already has things on the obvious numbers.
pick_port() {
  local p="$1" limit=$((${1} + 60))
  while [ "$p" -lt "$limit" ]; do
    if port_free "$p"; then echo "$p"; return 0; fi
    p=$((p + 1))
  done
  die "could not find a free port near $1"
}

install_docker() {
  command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1 && return
  bold "Installing Docker"
  curl -fsSL https://get.docker.com | sh
  ok "docker installed"
}

install_nginx() {
  command -v nginx >/dev/null 2>&1 && return
  bold "Installing nginx"
  if command -v apt-get >/dev/null 2>&1; then apt-get update -qq && apt-get install -y -qq nginx
  elif command -v dnf >/dev/null 2>&1; then dnf install -y nginx
  else die "install nginx yourself, then run this again"; fi
  ok "nginx installed"
}

# ───────────────────────────── configuration ─────────────────────────────

write_env() {
  if [ -f .env ]; then
    ok ".env already exists — keeping the secrets in it"
    local have_db have_api
    have_db="$(grep -E '^DB_PORT=' .env | cut -d= -f2)"
    have_api="$(grep -E '^API_PORT=' .env | cut -d= -f2)"
    if [ -n "$have_db" ] && ! port_free "$have_db" && ! docker ps --format '{{.Names}}' 2>/dev/null | grep -q '^sankalp-db$'; then
      local fixed; fixed="$(pick_port "$have_db")"
      sed -i "s/^DB_PORT=.*/DB_PORT=${fixed}/" .env
      warn "port $have_db is in use by something else — the database moved to $fixed"
    fi
    if [ -n "$have_api" ] && ! port_free "$have_api" && ! docker ps --format '{{.Names}}' 2>/dev/null | grep -q '^sankalp-api$'; then
      local fixedapi; fixedapi="$(pick_port "$have_api")"
      sed -i "s/^API_PORT=.*/API_PORT=${fixedapi}/" .env
      warn "port $have_api is in use by something else — the API moved to $fixedapi"
    fi
    return
  fi
  bold "Generating .env"
  local pw jwt dbport apiport
  pw="$(openssl rand -base64 30 | tr -d '/+=' | head -c 32)"
  jwt="$(openssl rand -base64 64 | tr -d '\n')"
  dbport="$(pick_port 5433)"
  apiport="$(pick_port 4010)"
  [ "$dbport" = "5433" ] || warn "5433 is taken — the database will use $dbport"
  [ "$apiport" = "4010" ] || warn "4010 is taken — the API will use $apiport"
  cat > .env <<ENV
APP_HOST=${APP_HOST}
POSTGRES_USER=sankalp
POSTGRES_PASSWORD=${pw}
POSTGRES_DB=sankalp
DB_PORT=${dbport}
API_PORT=${apiport}
JWT_SECRET=${jwt}
SESSION_DAYS=30
COOKIE_SECURE=true
ADMIN_EMAIL=${ADMIN_EMAIL:-admin@geoapp.in}
ACCOUNT_DOMAIN=${ACCOUNT_DOMAIN:-geoapp.in}
ENV
  chmod 600 .env
  ok "database password and signing key generated"
}

write_vhost() {
  local port; port="$(grep -E '^API_PORT=' .env | cut -d= -f2)"
  local conf=/etc/nginx/sites-available/sankalp-dpr
  [ -d /etc/nginx/sites-available ] || conf=/etc/nginx/conf.d/sankalp-dpr.conf

  bold "Adding the site to nginx"
  cat > "$conf" <<NGINX
# Sankalp DPR — added by deploy.sh. Other sites on this server are untouched.
server {
    listen 80;
    listen [::]:80;
    server_name ${APP_HOST};

    client_max_body_size 32m;
    access_log /var/log/nginx/sankalp-dpr.access.log;
    error_log  /var/log/nginx/sankalp-dpr.error.log;

    location / {
        proxy_pass http://127.0.0.1:${port};
        proxy_http_version 1.1;
        proxy_set_header Host              \$host;
        proxy_set_header X-Real-IP         \$remote_addr;
        proxy_set_header X-Forwarded-For   \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
NGINX

  [ -d /etc/nginx/sites-enabled ] && ln -sf "$conf" /etc/nginx/sites-enabled/sankalp-dpr
  nginx -t || die "nginx rejected the configuration — nothing was reloaded, your other sites are fine"
  systemctl reload nginx 2>/dev/null || service nginx reload
  ok "site added and nginx reloaded"
}

issue_certificate() {
  bold "Certificate"
  if ! command -v certbot >/dev/null 2>&1; then
    if command -v apt-get >/dev/null 2>&1; then apt-get install -y -qq certbot python3-certbot-nginx
    elif command -v dnf >/dev/null 2>&1; then dnf install -y certbot python3-certbot-nginx
    else warn "certbot is not installed — the site will work on http:// only"; return; fi
  fi
  if certbot --nginx -d "$APP_HOST" --non-interactive --agree-tos \
       -m "${ADMIN_EMAIL:-admin@geoapp.in}" --redirect 2>&1 | tail -4; then
    ok "https is on, and certbot will renew it by itself"
  else
    warn "the certificate could not be issued — usually DNS has not propagated yet."
    warn "the site works on http:// meanwhile; run this once DNS resolves:"
    warn "    sudo certbot --nginx -d $APP_HOST --redirect"
    # without TLS the cookie must not insist on it, or nobody can sign in
    sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=false/' .env
    warn "COOKIE_SECURE set to false so sign-in works over http — set it back to true after the certificate is issued"
  fi
}

# ───────────────────────────── the application ─────────────────────────────

bring_up() {
  bold "Building and starting"
  docker compose up -d --build
  ok "containers running"

  bold "Waiting for the database"
  for _ in $(seq 1 40); do
    docker compose exec -T db pg_isready -q >/dev/null 2>&1 && break
    sleep 2
  done

  bold "Applying the schema"
  docker compose exec -T api npx prisma migrate deploy
  ok "schema applied"

  bold "Creating the accounts"
  docker compose exec -T api node prisma/seed.js
}

import_letters() {
  local file="${LETTERS_JSON:-$HERE/data/letters.json}"
  [ -f "$file" ] || { warn "no letters file at $file — skipping the import"; return; }
  bold "Importing the existing letter register"
  docker compose cp "$file" api:/tmp/letters.json
  # it skips a register that is already loaded, so running this twice is safe
  docker compose exec -T api node scripts/import-letters.js /tmp/letters.json
}

health() {
  local port; port="$(grep -E '^API_PORT=' .env | cut -d= -f2)"
  bold "Checking it answers"
  for _ in $(seq 1 20); do
    if curl -fsS "http://127.0.0.1:${port}/api/health" >/dev/null 2>&1; then
      ok "the API is healthy"
      return 0
    fi
    sleep 2
  done
  warn "the API did not answer — look at: docker compose logs -n 80 api"
  return 1
}

# ───────────────────────────── go ─────────────────────────────

case "$MODE" in
  --check|-c|check)
    survey
    echo
    bold "Nothing was changed. Run './deploy.sh' with sudo to install."
    ;;

  --update|-u|update)
    need_root
    bold "Updating"
    docker compose up -d --build
    docker compose exec -T api npx prisma migrate deploy
    health
    bold "Updated."
    ;;

  *)
    need_root
    survey
    echo
    install_docker
    install_nginx
    write_env
    bring_up
    import_letters
    write_vhost
    issue_certificate
    docker compose restart api >/dev/null
    health || true
    echo
    bold "Done."
    echo "  Open   : https://${APP_HOST}"
    echo "  Sign in: the accounts and first passwords are in $HERE/CREDENTIALS.txt"
    echo "  Logs   : docker compose -f $HERE/docker-compose.yml logs -f api"
    echo
    warn "Read CREDENTIALS.txt, hand the passwords out, then delete the file."
    ;;
esac
