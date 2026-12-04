# OS Nepal monitoring

Do the steps in order. Stop if one fails.

## A. Laptop: commit and push
Extract the zip in the project root, then:

    cd ~/Downloads/os-nepal
    GRAFANA_ADMIN_PASSWORD=x POSTGRES_DB=x POSTGRES_MONITOR_PASSWORD=x docker compose -f monitoring/docker-compose.yml config --quiet && echo OK

Checks the Compose file using temporary dummy values; starts nothing.

    git add monitoring .github/workflows/deploy.yml

Stages only monitoring and the workflow (not back-end/.env.example).

    git status

Confirm no .env or secret file is listed.

    git commit -m "Add monitoring stack [skip ci]"

`[skip ci]` stops GitHub Actions from redeploying the app.

    git push origin main

Uploads the commit.

## B. VPS: pre-checks (read only)

    cd /opt/os-nepal && git status

Must be a Git repo with no conflicting local changes.

    docker network ls

Confirm os-nepal_os-nepal-net exists.

    ip route | grep 172.30

Should print nothing (the subnet is free).

    docker exec os-nepal-rabbitmq rabbitmq-plugins list -e

Should include rabbitmq_prometheus. If not, enable it (no restart needed):
`docker exec os-nepal-rabbitmq rabbitmq-plugins enable rabbitmq_prometheus`

    free -h

Check available RAM; aim for at least 1 GiB.

## C. VPS: pull and configure

    git pull --ff-only origin main

Downloads the new files; refuses if histories diverged.

    cp monitoring/.env.example monitoring/.env && chmod 600 monitoring/.env

Creates the private settings file, readable only by you.

    nano monitoring/.env

Fill in strong passwords (use letters and numbers) and the database name.

## D. VPS: read-only database user

    docker exec -it os-nepal-db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

Opens a database shell without restarting anything. Then type:

    CREATE ROLE monitoring LOGIN;
    GRANT pg_monitor TO monitoring;
    \password monitoring
    \q

Creates a user that can only read statistics, sets its password (same as in .env), and exits.

## E. VPS: start
All commands run from /opt/os-nepal.

    docker compose -f monitoring/docker-compose.yml config --quiet

Validates settings (Compose reads monitoring/.env automatically).

    docker compose -f monitoring/docker-compose.yml pull

Downloads images. Nothing starts yet.

    docker compose -f monitoring/docker-compose.yml up -d

Starts only the monitoring project in the background.

## F. Verify

    docker compose -f monitoring/docker-compose.yml ps

All 8 services should be "running" (not restarting).

    sudo ufw status

If active, Prometheus needs permission to reach Node Exporter:
`sudo ufw allow from 172.30.0.0/24 to 172.30.0.1 port 9100 proto tcp`

    curl -s http://127.0.0.1:9090/api/v1/targets | grep -o '"health":"[a-z]*"' | sort | uniq -c

Counts healthy targets; expect 9 "up".

    docker stats --no-stream

Shows actual memory use.

    curl -s http://127.0.0.1:8003/api/health

Confirms the app is still healthy.

## G. Open Grafana (run on the laptop)

    ssh -L 3000:127.0.0.1:3000 -L 9090:127.0.0.1:9090 -L 9093:127.0.0.1:9093 myadmin@YOUR_VPS_IP

Creates an encrypted tunnel. Keep it open and visit http://localhost:3000.

## H. Test an alert (on the VPS)

    docker compose -f monitoring/docker-compose.yml stop redis-exporter

Stops only the exporter. After about 3 minutes TargetDown appears at http://localhost:9093.

    docker compose -f monitoring/docker-compose.yml start redis-exporter

Starts it again.

## Stop monitoring

    docker compose -f monitoring/docker-compose.yml down

Removes monitoring containers; stored data is kept.

## Limits
- API error rates are not measured: the API has no /metrics endpoint.
- /api/health does not check the database or Redis; their exporters do.
- Worker health is inferred from the email_jobs consumer count.
- If the whole VPS goes down, nothing here can alert you.
