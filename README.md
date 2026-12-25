# OpsPulse

Full-stack incident management and service monitoring dashboard built with the MERN stack (React + Vite, Express, MongoDB) and containerized with Docker Compose.

## Features
- Service Monitoring: Register services (prod, staging, dev), track health status (healthy, degraded, down), latency, and uptime.
- Incident Lifecycle: Create P1/P2/P3 incidents, transition status (open -> investigating -> resolved), and record resolvedAt timestamps.
- Incident Timeline: Inspect selected incidents and post investigation notes with author and timestamp metadata.
- Containerized Stack: Multi-stage Nginx frontend build, Node/Express API, and persistent MongoDB volume.

## Quick Start (Docker Compose)
Run:
  docker compose up -d --build
  docker compose ps

- Frontend: http://localhost:5173
- API Health: http://localhost:5000/api/health
- MongoDB: localhost:27017

## API Endpoints
- GET /api/health - Health check
- GET /api/services / POST /api/services - List or register services
- GET /api/incidents / POST /api/incidents - List or create incidents
- PATCH /api/incidents/:id - Update incident status
- POST /api/incidents/:id/timeline - Append a timeline note

## Kubernetes / Minikube (Optional)
Manifests are available under k8s/ for local cluster deployment.
