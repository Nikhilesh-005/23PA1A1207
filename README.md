# Campus Services Portal 

## Tech Stack
*   Node.js
*   Express.js
*   JavaScript (ES6 Modules)
*   Axios
*   dotenv
*   express-validator
*   uuid
*   cors


## Installation
```bash
npm install
```

### Development Mode (with hot reloading)
```bash
npm run dev
```

## API Endpoints
*   `GET /health` - Base health monitoring route.
*   `GET /api/vehicle-scheduler/health` - Vehicle Scheduler health check endpoint.
*   `GET /api/notification-service/health` - Notification Service health check endpoint.
*   `GET /api/vehicle-scheduler/schedule/:depotId` - Return knapsack-optimized schedule list for the given depot.
*   `GET /api/notifications/priority/:studentId` - Return sorted priority inbox of notifications.

## How to Test
Ensure the server is running on `http://localhost:5000`. You can perform verification requests using the following `curl` operations:

### 1. Test Health Checks (Success)
```bash
curl -X GET http://localhost:5000/api/vehicle-scheduler/health
curl -X GET http://localhost:5000/api/notification-service/health
```

### 2. Test Vehicle Maintenance Scheduler 
```bash
curl -X GET http://localhost:5000/api/vehicle-scheduler/schedule/1
```

### 2. Test Vehicle Maintenance Scheduler 
```bash
curl -X GET http://localhost:5000/api/vehicle-scheduler/schedule/abc
```

### 3. Test Priority Inbox 
```bash
curl -X GET "http://localhost:5000/api/notifications/priority/12345?limit=3"
```

### 4. Test Priority Inbox 
```bash
curl -X GET http://localhost:5000/api/notifications/priority/abc

