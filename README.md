# Node.js Event-Driven Microservices Architecture

A production-style microservices assignment built with Node.js, Express, MongoDB, NATS, and Docker.

---

## 📐 Architecture Diagram

```
                                    +-----------------------+
                                    |     Client / HTTP     |
                                    +-----------+-----------+
                                                |
                                                | REST API Requests
                                                v
                                    +-----------------------+
                                    |      API Gateway      |  (Port: 3000)
                                    |  - Rate Limiting      |
                                    |  - Helmet & CORS      |
                                    |  - JWT Authentication |
                                    +-----------+-----------+
                                                |
                                                | REST Forwarding
                                                v
                                    +-----------------------+
                                    |     User Service      |  (Port: 3001)
                                    |  - Register / Login   |
                                    |  - Bcrypt / Joi       |
                                    |  - User MongoDB       |
                                    +-----------+-----------+
                                                |
                                   Publishes    | Event: user.created
                                   NATS Event   v
                                    +-----------------------+
                                    |      NATS Broker      |  (Port: 4222)
                                    +-----------+-----------+
                                                |
                                   Subscribes   | Event: user.created
                                   NATS Event   v
                                    +-----------------------+
                                    | Notification Service  |  (Port: 3002)
                                    |  - Idempotent Rx      |
                                    |  - Event Logging      |
                                    |  - Notification Mongo |
                                    +-----------------------+
```

---

## 📁 Repository Directory Structure

```
.
├── docker-compose.yml
├── README.md
├── shared/
│   └── events/
│       └── userCreatedContract.js
├── api-gateway/
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── index.js
│       ├── config/
│       │   └── env.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── errorHandler.js
│       │   └── rateLimiter.js
│       └── routes/
│           └── proxy.routes.js
├── user-service/
│   ├── .env
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── index.js
│       ├── config/
│       │   ├── database.js
│       │   ├── env.js
│       │   └── nats.js
│       ├── events/
│       │   └── userCreatedPublisher.js
│       ├── middleware/
│       │   ├── errorHandler.js
│       │   └── validate.js
│       ├── models/
│       │   └── User.js
│       ├── routes/
│       │   └── user.routes.js
│       └── services/
│           └── user.service.js
└── notification-service/
    ├── .env
    ├── .env.example
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── app.js
        ├── index.js
        ├── config/
        │   ├── database.js
        │   ├── env.js
        │   └── nats.js
        ├── events/
        │   └── userCreatedSubscriber.js
        ├── middleware/
        │   └── errorHandler.js
        ├── models/
        │   ├── Notification.js
        │   └── ProcessedEvent.js
        ├── routes/
        │   └── notification.routes.js
        └── services/
            └── notification.service.js
```

---

## 🛠️ Microservices Overview & Roles

### 1. API Gateway (Port 3000)
- **Role**: Public entry point for all external client traffic.
- **Features**:
  - Helmet security headers (`helmet`)
  - Cross-Origin Resource Sharing (`cors`)
  - Rate limiting (100 requests / 15 minutes window via `express-rate-limit`)
  - JWT Authentication verification middleware
  - Reverse proxy routing to downstream microservices using `express-http-proxy`.

### 2. User Service (Port 3001)
- **Role**: Internal user management microservice.
- **Features**:
  - Input validation using `Joi`
  - Password hashing using `bcryptjs`
  - Persistence in MongoDB (`user_db`)
  - JWT generation upon registration and login
  - Event Publisher: Asynchronously publishes `user.created` event payload over NATS.

### 3. Notification Service (Port 3002)
- **Role**: Internal asynchronous event subscriber microservice.
- **Features**:
  - NATS subscriber listening to `user.created` topic with queue group support (`notification-service-group`).
  - **Idempotency Guarantee**: Ensures exactly-once processing using a MongoDB `ProcessedEvent` collection indexed uniquely on `eventId`. Duplicate events are skipped safely.
  - Generates and stores welcome notification records in MongoDB (`notification_db`).

---

## 🔄 Event Flow

```
[ Client ] 
    │  1. POST /api/users/register
    ▼
[ API Gateway ]
    │  2. Forward REST Request
    ▼
[ User Service ]
    │  3. Validate Input (Joi)
    │  4. Hash Password (Bcrypt)
    │  5. Save User to MongoDB
    │  6. Publish `user.created` Event (NATS)
    ├─────────────────────────────┐
    ▼                             ▼
[ Response 201 Created ]     [ NATS Broker ]
                                  │
                                  │ 7. Deliver Event
                                  ▼
                    [ Notification Service ]
                                  │
                                  │ 8. Idempotency Check (ProcessedEvent collection)
                                  │ 9. Store Notification Record in MongoDB
                                  ▼
                            [ Action Completed ]
```

### Shared Event Contract (`user.created`)

```json
{
  "eventId": "a7b3c1d2-9e8f-4a5b-9123-1234567890ab",
  "eventType": "user.created",
  "timestamp": "2026-08-12T12:00:00.000Z",
  "data": {
    "userId": "66ba3a1e0b5c1234567890ab",
    "email": "jane.doe@example.com",
    "name": "Jane Doe",
    "createdAt": "2026-08-12T12:00:00.000Z"
  }
}
```

---

## ⚙️ Environment Variables

### API Gateway (`api-gateway/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Listening HTTP port | `3000` |
| `USER_SERVICE_URL` | Downstream User Service URL | `http://localhost:3001` (Docker: `http://user-service:3001`) |
| `JWT_SECRET` | Secret key for verifying JWT tokens | `super_secret_jwt_key_production_grade_2026` |

### User Service (`user-service/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Listening HTTP port | `3001` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/user_db` |
| `NATS_URL` | NATS Server connection URL | `nats://localhost:4222` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `super_secret_jwt_key_production_grade_2026` |

### Notification Service (`notification-service/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Listening HTTP port | `3002` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/notification_db` |
| `NATS_URL` | NATS Server connection URL | `nats://localhost:4222` |

---

## 🚀 Running Locally with Docker Compose

### Prerequisites

Make sure the following are installed:

- Docker v20+
- Docker Compose v2+

### Start Services

From the project root directory, run:

```bash
docker compose up --build -d
```

This will build and start all microservices, databases, and the NATS broker.

### Check Running Services

To verify that all containers are running:

```bash
docker compose ps
```

The following services should show as `Up`:

- API Gateway
- User Service
- Notification Service
- User MongoDB
- Notification MongoDB
- NATS

### Check Container Logs

View logs for all services:

```bash
docker compose logs -f
```

View User Service logs:

```bash
docker compose logs -f user-service
```

View Notification Service logs:

```bash
docker compose logs -f notification-service
```

View API Gateway logs:

```bash
docker compose logs -f api-gateway
```

### Stop Services

To stop the services:

```bash
docker compose down
```

> **Note:** This stops and removes the containers while keeping the MongoDB data.

### Remove Services and Database Data

To completely remove the containers and stored MongoDB data:

```bash
docker compose down -v
```

> **Warning:** `docker compose down -v` removes the Docker volumes and permanently deletes the stored MongoDB data.

---

## 🧪 API Documentation & Endpoints

### 1. User Registration (Public)
- **Method**: `POST`
- **URL**: `http://localhost:3000/api/users/register`
- **Headers**: `Content-Type: application/json`

#### Request Body
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "securepassword123"
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "createdAt": "2026-08-12T12:00:00.000Z",
      "updatedAt": "2026-08-12T12:00:00.000Z",
      "id": "66ba3a1e0b5c1234567890ab"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}

### Example

To test user registration through the API Gateway using PowerShell:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/register" -Method POST -ContentType "application/json" -Body '{"name":"Gateway Test","email":"gatewaytest123@example.com","password":"securepassword123"}'

```

---

### 2. User Login (Public)
- **Method**: `POST`
- **URL**: `http://localhost:3000/api/users/login`
- **Headers**: `Content-Type: application/json`

#### Request Body
```json
{
  "email": "jane.doe@example.com",
  "password": "securepassword123"
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "id": "66ba3a1e0b5c1234567890ab"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 3. Get Current User Profile (Protected)
- **Method**: `GET`
- **URL**: `http://localhost:3000/api/users/me`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`

#### Response `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "66ba3a1e0b5c1234567890ab",
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "createdAt": "2026-08-12T12:00:00.000Z",
    "updatedAt": "2026-08-12T12:00:00.000Z"
  }
}
```

---

### 4. Fetch Stored Notifications (Notification Service Direct / Internal)
- **Method**: `GET`
- **URL**: `http://localhost:3002/api/notifications`

#### Response `200 OK`
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "66ba3a250b5c1234567890ac",
      "userId": "66ba3a1e0b5c1234567890ab",
      "email": "jane.doe@example.com",
      "title": "Welcome to Platform!",
      "message": "Welcome to our platform, Jane Doe! Your account (jane.doe@example.com) was successfully created.",
      "type": "WELCOME_EMAIL",
      "status": "SENT",
      "eventId": "a7b3c1d2-9e8f-4a5b-9123-1234567890ab",
      "createdAt": "2026-08-12T12:00:01.000Z"
    }
  ]
}
```

---

## 🔒 Security Considerations

1. **Password Security**: Passwords are formatted with salt rounds (10) using `bcryptjs` and hidden from queries (`select: false`).
2. **Input Sanitization**: Joi schemas enforce strict validation rules on registration and login to block injection attempts.
3. **Gateway Protection**:
   - `helmet` applies headers like `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`.
   - `express-rate-limit` prevents brute-force login attempts and DDoS attacks.
   - JWT secret verification ensures unauthenticated clients cannot reach internal protected routes.
4. **Network Isolation**: Microservices run within an isolated internal bridge network (`microservices_network`). Only the API Gateway port (`3000`) is exposed externally in production settings.

---

## 🛡️ Reliability & Fault Tolerance

1. **Idempotency Strategy**: Event delivery can occasionally undergo duplicate transmissions (at-least-once delivery). To guarantee idempotency, Notification Service records incoming `eventId`s in a dedicated MongoDB collection (`ProcessedEvent`) backed by a unique index. Duplicate attempts trigger a code `11000` duplicate key handling routine and are cleanly ignored.
2. **NATS Auto-Reconnect**: NATS connection client handles automatic background reconnection with status listeners (`status()`) to resume subscription streams seamlessly after network blinks.
3. **Graceful Shutdown**: All services catch `SIGINT` and `SIGTERM` signals to gracefully close HTTP servers, drain NATS connections (`nc.drain()`), and disconnect Mongoose instances before process exit.
4. **Async Error Handling**: Express route handlers use central error handling middleware to capture async exceptions cleanly.

---

## 🚀 Production Enhancement: NATS JetStream Integration

In core NATS pub/sub mode, messages are held in-memory and delivered immediately to connected subscribers. If a subscriber service is down when a message is published, the message may be lost.

### How JetStream Solves This in Production:
1. **Durable Storage & Persistence**: JetStream introduces persistent stream storage on disk/file. Messages are written to a stream log before delivery.
2. **Durable Consumers & Acknowledgments (`ACK`)**: Consumers can register durable consumer names. Notification Service explicitly sends an `ack()` back to JetStream after processing an event. If processing fails or times out, JetStream redelivers the message automatically.
3. **Replay & Backpressure**: New instances of Notification Service can catch up on historical events by replaying the stream from a specific sequence or timestamp.

---

## 🔮 Future Improvements
- Add Distributed Tracing using OpenTelemetry and Jaeger for tracking cross-service request lifecycles.
- Implement Centralized Secrets Management (AWS Secrets Manager / HashiCorp Vault).
- Add automated end-to-end integration tests using Jest and Supertest.
