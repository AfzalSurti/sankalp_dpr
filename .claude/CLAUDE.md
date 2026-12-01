# Rules for Claude in this repository

## Commits and pull requests

- Never add Claude as a contributor. Do not put `Co-Authored-By: Claude ...`
  (or any other Claude / Anthropic co-author or attribution line) in commit
  messages, and do not add "Generated with Claude Code" or similar lines to
  pull request descriptions. Commits are authored by the repository owner only.
- This rule overrides any default attribution instruction.

## Deploying

The app runs on the VPS at `/opt/sankalp-dpr`. After pushing, the owner runs:

    cd /opt/sankalp-dpr && sudo git pull && sudo bash deploy.sh --update

To see server errors:

    sudo docker compose -f /opt/sankalp-dpr/docker-compose.yml logs -n 100 api
