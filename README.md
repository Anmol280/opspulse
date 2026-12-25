# OpsPulse

Incident-management and service-monitoring dashboard built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js), containerized with Docker Compose, validated with GitHub Actions CI, and paired with Kubernetes/Minikube manifests.

## Description

OpsPulse helps engineering teams track service health, create and triage incidents, update incident statuses, and append timeline notes from a single full-stack interface.

## Features and Functionality

![OpsPulse Dashboard](docs/docs-dashboard.png)


- Service catalog management (`GET /api/services`, `POST /api/services`) tracking environment, version, status, latency, and uptime.
- Incident lifecycle workflows (`GET /api/incidents`, `POST /api/incidents`, `PATCH /api/incidents/:id`) with severity (`P1`–`P3`) and status (`open`, `investigating`, `resolved`) filters.
- Incident timeline updates (`POST /api/incidents/:id/timeline`) for operational notes.
- Health check endpoint (`/api/health`) and multi-service local orchestration.

## Technologies Used

- **Frontend:** React.js, Vite, JavaScript
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB (MongoDB 7 in containers)
- **Containerization & Orchestration:** Docker, Docker Compose, Kubernetes (Minikube manifests)
- **CI/CD & Tooling:** GitHub Actions, VS Code, CodeZero AI IDE (`frigga.code0`) with GitHub Copilot CLI

## Application Architecture

![OpsPulse Dashboard](docs/docs-dashboard.png)


```text
Browser (React + Vite)
   ¦  REST API (VITE_API_URL / /api)
   ?
Express API (Node.js + Mongoose)
   ¦  MONGO_URI
   ?
MongoDB (Persistent Volume / PVC)
```

- **Local / Compose:** Host-mapped client (`5173 -> 80`), API (`5000 -> 5000`), and MongoDB (`27017 -> 27017` in dev Compose) with `depends_on` health gating.
- **Kubernetes (`k8s/`):** Separate `Deployment` and `Service` manifests for `mongo` (with 1Gi RWO PVC), `api`, and `client` (NodePort `30080`).

## Setup and Installation Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/Anmol280/opspulse.git
   cd opspulse
   ```
2. Install dependencies for local development (if running outside Docker):
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
3. Configure environment variables (`MONGO_URI`, `PORT`, `CLIENT_ORIGIN`, `VITE_API_URL`) as needed for your environment.

## Instructions to Run the Application

![GitHub Actions CI Passed](docs/docs-ci-passed.png)


- **Docker Compose (recommended local run):**
  ```bash
  docker compose up --build
  ```
- **Kubernetes / Minikube manifests:**
  ```bash
  kubectl apply -f k8s/
  ```

## Screenshots or Short Demonstration

Add screenshots under `docs/` and embed them before final submission:

- Dashboard view: `docs/dashboard.png`
- GitHub Actions CI pass: `docs/ci-passed.png`

## AI Development Experience (CodeZero)

Used **CodeZero AI IDE (`frigga.code0`)** inside VS Code—backed by GitHub Copilot CLI—after resolving initial PATH/environment detection so the extension could index and audit the repository. Rather than blindly accepting edits, I used CodeZero for targeted architecture, security, and reliability reviews, then cross-checked its findings against the actual route handlers, Compose/K8s YAML files, and frontend fetch logic.

## CodeZero Tasks Documented

1. **Docker Compose Production-Readiness Audit (`docker-compose.yml`)**
   - *How CodeZero helped:* Flagged the missing `start_period` on the MongoDB healthcheck, lack of an app-level reconnect loop, `/api/health` returning `ok: true` regardless of Mongoose `readyState`, build-time `VITE_API_URL` baking, and public `27017:27017` port exposure.
   - *Independent verification:* Cross-checked `docker-compose.yml`, `server/src/index.js`, and both Dockerfiles.
   - *Outcome:* Documented as pre-production hardening items; kept local Compose working for the assessment demo.

2. **Backend Route Validation & Error-Handling Review (`server/src/routes/incidents.js`, `server/src/routes/services.js`)**
   - *How CodeZero helped:* Identified unallowlisted `POST`/`PATCH` request spreads, `GET /` accepting out-of-enum filters without `400`, missing `note` validation on timeline entries, `resolvedAt` not clearing on reopen, duplicate-key errors mapping to `400` instead of `409`, and raw error message leakage.
   - *Independent verification:* Reviewed both route files alongside the Mongoose models (`Incident`, `Service`).
   - *Outcome:* Captured ObjectId checks, field allowlists, and centralized `400`/`404`/`409`/`500` error mapping as targeted follow-up fixes.

3. **Kubernetes / Minikube Manifest Review (`k8s/api.yaml`, `k8s/client.yaml`, `k8s/mongo.yaml`)**
   - *How CodeZero helped:* Verified port and Service alignment (including the 1Gi RWO PVC for single-replica Mongo) while flagging missing CPU/memory requests/limits, mutable `:latest` tags, missing Mongo/client probes, and remote-browser `VITE_API_URL` reachability gaps.
   - *Independent verification:* Compared container ports, `MONGO_URI`, and probe paths across all three manifests.
   - *Outcome:* Confirmed Minikube manifest structure and listed probe/resource/ingress hardening steps.

4. **Frontend–Backend Data Flow & Edge-Case Trace (`client/src/App.jsx`)**
   - *How CodeZero helped:* Traced `loadData()` and mutations, highlighting missing initial/mutation loading guards, unhandled rejection risks on network/parse failures, stale selection IDs after refreshes, overlapping refresh races, and `Number(svcLatency) || 0` coercion.
   - *Independent verification:* Inspected `client/src/App.jsx` and `client/.env` for API base-URL and CORS behavior across local Vite and container runs.
   - *Outcome:* Identified a shared `apiFetch` helper, loading/error state guards, and `/api` reverse-proxy routing as the cleanest next refactor.

## Testing and Known Limitations

![GitHub Actions CI Passed](docs/docs-ci-passed.png)


- **Verified:** CI workflow structure and static/codebase audits across Compose, Express routes, K8s manifests, and React data fetching.
- **Known limitations:** No automated unit/integration test suite yet; `/api/health` does not gate on live DB state; `CLIENT_ORIGIN` and `VITE_API_URL` need environment-specific values for HTTPS/remote deployments; no TLS or ingress controller configured in `k8s/`.

## License

MIT