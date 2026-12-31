# BBSE: Best Buy And Sell Ever

Java Microservice Project for Learning

## Repository layout

| Path | Contents |
| --- | --- |
| `backend/` | Maven build: parent POM, wrapper and shared build configuration |
| `backend/services/` | Spring Boot applications |

## Getting started

Requires JDK 25. The wrapper downloads Maven.

```powershell
cd backend
.\mvnw.cmd -B verify
.\mvnw.cmd -pl :product spring-boot:run
```

On Linux or macOS, use `./mvnw` instead of `.\mvnw.cmd`.

Health check: http://localhost:8080/actuator/health

## References

- YAS: https://github.com/nashtech-garage/yas
