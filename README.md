# BBSE: Best Buy And Sell Ever

Java Microservice Project for Learning

## Repository layout

| Path | Contents |
| --- | --- |
| `backend/` | Maven build: parent POM, wrapper and shared build configuration |
| `backend/services/` | Spring Boot applications |
| `frontend/backoffice/` | Admin UI: React, Vite, Tailwind CSS |
| `compose.yaml` | Infrastructure for local development |

## Getting started

Requires JDK 25 and Docker. The wrapper downloads Maven.

```powershell
docker compose up -d --wait
cd backend
.\mvnw.cmd -B verify
.\mvnw.cmd -pl :product spring-boot:run
```

On Linux or macOS, use `./mvnw` instead of `.\mvnw.cmd`.

- API docs: http://localhost:8080/swagger-ui.html
- Health check: http://localhost:8080/actuator/health

PostgreSQL listens on port 5433. Copy `.env.example` to `.env` to change the port or credentials.
Tests start their own temporary PostgreSQL, so `verify` needs Docker but not `docker compose`.
It also writes a coverage report to `services/product/target/site/jacoco/index.html`.

The admin API has no authentication yet. The service only accepts connections from this machine.

### Admin UI

Requires Node.js 24. Start the product service first, then in another terminal:

```powershell
cd frontend\backoffice
npm install
npm run dev
```

Open http://localhost:5180. Requests to `/api` are forwarded to the product service on port 8080.
Checks: `npm run lint`, `npm test`, `npm run build`.

## References

- YAS: https://github.com/nashtech-garage/yas
