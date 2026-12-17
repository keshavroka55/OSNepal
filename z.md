Remaining task for this ok ? 

Watchdog alert: an always-firing alert sent to an external heartbeat service (UptimeRobot or Healthchecks.io). If the heartbeat stops, your VPS or monitoring is dead. This is the one failure monitoring on the same machine can't report about itself.

App changes: prom-client metrics with a GET /metrics endpoint, and a GET /api/ready that checks Postgres and Redis. This adds back-end/src/middleware/metrics.js, a change to app.js, and a new scrape job in prometheus.yml.

/metrics security: your API is reachable through Nginx, so /metrics would be public by default. We'll block it in Nginx, so only Prometheus inside Docker can read it.

New alerts: 5xx error rate, p95 latency, container restart loops, disk-will-fill-soon (predict_linear).

Rule tests: promtool check rules and promtool test rules, so alert mistakes are caught before they reach the VPS.

Silences: practice muting an alert for planned maintenance.



the part:02 one 

Stage	What it covers	Status
1	Structured logging in the API and worker	🔄 In progress
2	Labels vs. log content (mostly learning)	Not started 
> just updated the console with the proper logger and this is the main concepts
labels and loggers by the way. 
LABELS
Put information that has only a few possible values.
service = api
level   = error


Examples: api, frontend, info, error, warn.

LOG CONTENT
Put information that changes frequently.
requestId = req-101
userId    = user-45
route     = /login
status    = 500
message   = Database connection failed

3	Add Loki and Alloy	Not started  
> create the file of alloy and loki, update the monitoring/docker-container.yml file and test. 


4	Grafana datasource and Logs dashboard	Not started
> setup of grafana dashboards and testing the logs of request success and failed there. (need to review more on later days)
>

5	Log-based alerts	Not started

6	VPS: Nginx JSON logs and Docker log rotation	Not started

7	Memory check and swap	Not started

8	Final end-to-end test	Not started