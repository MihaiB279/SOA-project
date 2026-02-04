# Smart Study Room Booking System

A microservices-based system for managing university study room reservations, built with Service-Oriented Architecture (SOA) principles.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         NGINX Load Balancer                          │
│                            (Port 80)                                 │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │
┌─────────────────────────────────▼───────────────────────────────────┐
│                         API Gateway (8080)                           │
│                      JWT Authentication Filter                       │
└──────────┬─────────────────────┬─────────────────────┬──────────────┘
           │                     │                     │
           ▼                     ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│   Auth Service   │  │ Booking Service  │  │Notification Svc  │
│     (8081)       │  │     (8082)       │  │     (8083)       │
└────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
         │                     │                     │
         ▼                     │                     │
    PostgreSQL                 │    ┌────────────────┘
                               ▼    ▼
                    ┌─────────────────────────┐
                    │   Kafka    │   RabbitMQ │
                    └──────────────────┬──────┘
                                       ▼
                              ┌────────────────┐
                              │  Email FaaS    │
                              │    (8086)      │
                              └────────────────┘
```

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 7, Micro-frontends |
| Backend | Spring Boot 4.0.1, Java 21 |
| Gateway | Spring Boot + JWT Filter |
| Message Broker | RabbitMQ 3.x |
| Event Streaming | Apache Kafka |
| FaaS | Python 3.11 |
| Database | PostgreSQL 15 |
| Load Balancer | NGINX |
| Containerization | Docker, Docker Compose |

## Project Structure

```
SOA-project/
├── api-gateway/              # API Gateway with JWT authentication
├── auth-service/             # User authentication service
├── booking-service/          # Room and booking management
├── notification-service/     # Notifications + WebSocket
├── faas/
│   └── email-notification/   # Serverless email function
├── frontend/
│   ├── shell/                # Main shell (host) MFE
│   ├── auth-ui/              # Authentication micro-frontend
│   ├── booking-ui/           # Booking micro-frontend
│   └── notifications-ui/     # Notifications micro-frontend
├── docker/
│   ├── docker-compose.yml
│   └── nginx/
│       └── nginx.conf
├── README.md
└── TUTORIAL.md
```

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for frontend development)
- Java 21 (for backend development)

### Running with Docker Compose

```bash
# Clone the repository
git clone <repository-url>
cd SOA-project

# Start all services
cd docker
docker-compose up --build

# Access the application
# Frontend: http://localhost:5173
# API: http://localhost:8080
```

### Service Ports

| Service | Port |
|---------|------|
| NGINX Load Balancer | 80 |
| API Gateway | 8080 |
| Auth Service | 8081 |
| Booking Service | 8082 |
| Notification Service | 8083 |
| Email FaaS | 8086 |
| Kafka | 9092 |
| RabbitMQ | 5672 |
| RabbitMQ Management | 15672 |

## API Endpoints

### Authentication
```
POST /auth/register    - Register new user
POST /auth/login       - Login and receive JWT token
```

### Rooms
```
GET  /rooms            - List all rooms
POST /rooms            - Create new room (requires JWT)
GET  /rooms/{id}/availability - Check room availability
```

### Bookings
```
GET  /bookings         - Get user's bookings
POST /bookings         - Create new booking (requires JWT)
```

### Notifications
```
GET  /notifications/user/{email}  - Get user notifications
WS   ws://localhost:8083/ws/notifications - WebSocket endpoint
```

## Event Flow

1. **User creates a booking** → Booking Service saves to DB
2. **Kafka event published** → `booking-created` topic
3. **Notification Service consumes** → Creates notification
4. **RabbitMQ message sent** → `booking-reminders` queue
5. **FaaS triggered** → Email function called
6. **WebSocket broadcast** → Real-time UI update

## Testing the System

```bash
# 1. Register a user
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"student@test.com","password":"password123"}'

# 2. Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@test.com","password":"password123"}'

# 3. Create a room (use token from login response)
curl -X POST http://localhost:8080/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{"name":"Study Room A","capacity":4}'

# 4. Create a booking
curl -X POST http://localhost:8080/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "X-User-Email: student@test.com" \
  -d '{"roomId":1,"startTime":"2026-02-10T10:00:00","endTime":"2026-02-10T12:00:00"}'
```

## Assignment Requirements

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Secured REST API | ✅ | JWT authentication in API Gateway |
| Load Balancer | ✅ | NGINX with upstream configuration |
| Message Broker (RabbitMQ) | ✅ | Booking reminders queue |
| Event Streaming (Kafka) | ✅ | booking-created topic |
| FaaS | ✅ | Python email notification function |
| Web App + Server Notifications | ✅ | React + WebSocket |
| Micro-Frontend Architecture | ✅ | Shell + 3 MFEs |
| Docker Containers | ✅ | Full docker-compose setup |
| Documentation | ✅ | README + Tutorial |

## Documentation

- [TUTORIAL.md](TUTORIAL.md) - Detailed tutorial on event-driven microservices with Kafka and RabbitMQ

## License

Educational project for SOA course.
