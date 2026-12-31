# BBSE: Best Buy And Sell Ever

Java Microservice Project for Learning

## Repository layout

| Path | Contents |
| --- | --- |
| `backend/` | Maven build: parent POM, wrapper and shared build configuration |
| `backend/services/` | Spring Boot applications |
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

The admin API has no authentication yet. The service only accepts connections from this machine.

## References

- YAS: https://github.com/nashtech-garage/yas
