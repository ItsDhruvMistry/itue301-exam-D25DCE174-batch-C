# SwiftParcel

SwiftParcel is a full-stack Courier Booking & Tracking System built with React (Vite), Express.js, and MongoDB (Mongoose). Customers can register, log in with JWT authentication, book standard or express parcels with live charge estimation, view and filter their parcels by status, and cancel booked parcels. The backend includes a structured middleware pipeline, schema-level validation, `node-cache` response caching on hubs, and non-blocking `EventEmitter` notifications.

---

## Run Steps

### 1. MongoDB Setup
1. Open **MongoDB Compass** and connect to:
   ```
   mongodb://localhost:27017/swiftparcel
   ```
2. Create (or open) the `swiftparcel` database and the `hubs` collection.
3. Insert the following 3 hub seed documents (one has `isOperational: false`):

```json
[
  {
    "name": "Ahmedabad Central Hub",
    "city": "Ahmedabad",
    "pincode": "380001",
    "isOperational": true
  },
  {
    "name": "Surat Express Hub",
    "city": "Surat",
    "pincode": "395003",
    "isOperational": true
  },
  {
    "name": "Vadodara North Hub",
    "city": "Vadodara",
    "pincode": "390001",
    "isOperational": false
  }
]
```

### 2. Backend Setup
```bash
cd backend
npm install
node server.js
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/swiftparcel` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your_jwt_secret_key` |
| `PORT` | Port for the Express server | `5000` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api/v1` |

---

## Bundle Size Comparison (Vite Production Build)

| Build Configuration | Main JS Bundle Size (KB) | Lazy Chunk (`AgentPanel`) |
|---|---|---|
| Before lazy loading (`AgentPanel` statically imported) | 274.96 kB | — |
| After lazy loading (`React.lazy` + `Suspense`) | 274.60 kB | 0.36 kB |

---

## Cache Timing Table (`GET /api/v1/hubs`)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 5.62 | 1.87 |
| 2 | 4.95 | 1.57 |
| 3 | 5.10 | 1.37 |
| **Average** | **5.22 ms** | **1.60 ms** |

**Interpretation:** Cache hits are more than 3× faster than cache misses because `node-cache` serves the hubs array directly from in-memory RAM instead of querying MongoDB over TCP.

---

## Richardson Maturity Model

**Level Reached: Level 2 (Resources + HTTP Verbs + Status Codes)**
SwiftParcel models distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement Level 3 HATEOAS hypermedia links in responses.

---

## Scaling Analysis (3 Instances Behind a Load Balancer)

When running 3 Node.js instances behind a load balancer, `node-cache` breaks because each instance maintains its own isolated in-memory cache—invalidating `hubs:all` via `PATCH /api/v1/hubs/:id` on one instance leaves stale data cached on the other two instances. Similarly, `EventEmitter` only emits events within a single process, so listeners or workers on other instances never receive `parcel-booked` events, and in-flight `setTimeout` notifications are lost if an instance restarts. To scale horizontally, replace `node-cache` with a shared distributed cache such as **Redis**, and replace `EventEmitter` with a durable message broker/queue such as **RabbitMQ** or **BullMQ (Redis-backed)**.
