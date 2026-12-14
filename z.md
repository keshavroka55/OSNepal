Remaining task for this ok ? 

Watchdog alert: an always-firing alert sent to an external heartbeat service (UptimeRobot or Healthchecks.io). If the heartbeat stops, your VPS or monitoring is dead. This is the one failure monitoring on the same machine can't report about itself.

App changes: prom-client metrics with a GET /metrics endpoint, and a GET /api/ready that checks Postgres and Redis. This adds back-end/src/middleware/metrics.js, a change to app.js, and a new scrape job in prometheus.yml.

/metrics security: your API is reachable through Nginx, so /metrics would be public by default. We'll block it in Nginx, so only Prometheus inside Docker can read it.

New alerts: 5xx error rate, p95 latency, container restart loops, disk-will-fill-soon (predict_linear).

Rule tests: promtool check rules and promtool test rules, so alert mistakes are caught before they reach the VPS.

Silences: practice muting an alert for planned maintenance.