# Campus Notification System Design

---

## Stage 1 — REST API Design

### API Specifications

| Method | Endpoint | Request Body | Success | Validation |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/notifications` | `studentId`, `type`, `title`, `message`, `priority` | `201` | `studentId` (int), `priority` (`Low`/`Medium`/`High`) |
| `GET` | `/notifications/:notificationId` | None | `200` | UUID parameter |
| `GET` | `/notifications/student/:studentId` | None (Query: `limit`, `offset`) | `200` | `studentId` (int) |
| `PATCH`| `/notifications/:notificationId/read` | None | `200` | UUID parameter |
| `DELETE`| `/notifications/:notificationId` | None | `200` | UUID parameter |
| `POST` | `/notifications/bulk` | `studentIds` (array), `type`, `title`, `message`, `priority` | `202` | `studentIds` (array of ints) |

*   **Real-Time Push**: Server-Sent Events (SSE) is chosen over WebSockets. Campus alerts are strictly one-way server-to-client notifications. SSE runs natively over HTTP, is lightweight, and supports automatic reconnection out of the box.

---

## Stage 2 — Database Design

PostgreSQL is selected for its strict ACID compliance (ensures consistent read/unread states), partial indexing, and simple read replica scalability.

### Schema DDL
```sql
CREATE TABLE students (
    student_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(15) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notification_recipients (
    recipient_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    notification_id UUID NOT NULL REFERENCES notifications(notification_id) ON DELETE CASCADE,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT unique_recipient_notif UNIQUE (notification_id, student_id)
);

CREATE INDEX idx_recipients_unread ON notification_recipients(student_id) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_date ON notifications(created_at DESC);
```

### CRUD Queries
*   **Insert**:
    ```sql
    INSERT INTO notifications (notification_id, type, title, message, priority) VALUES (?, ?, ?, ?, ?);
    INSERT INTO notification_recipients (notification_id, student_id) VALUES (?, ?);
    ```
*   **Read**:
    ```sql
    SELECT n.*, r.is_read FROM notification_recipients r 
    JOIN notifications n ON r.notification_id = n.notification_id
    WHERE r.student_id = ? ORDER BY r.is_read ASC, n.created_at DESC LIMIT ? OFFSET ?;
    ```
*   **Update (Mark Read)**:
    ```sql
    UPDATE notification_recipients SET is_read = TRUE, read_at = NOW() 
    WHERE notification_id = ? AND student_id = ? AND is_read = FALSE;
    ```
*   **Delete**:
    ```sql
    DELETE FROM notifications WHERE notification_id = ?;
    ```

---

## Stage 3 — SQL Optimization

*   **Bottlenecks**: Full table scans occur if columns are unindexed. In-memory sorting by `createdAt DESC` causes high database CPU/disk load at scale.
*   **Best Practice**: Indexing every column is avoided because it degrades write speeds (`INSERT`/`DELETE`) and increases index storage size in memory.
*   **Composite Index**:
    ```sql
    CREATE INDEX idx_recipients_active_fetch ON notification_recipients (student_id, is_read) INCLUDE (notification_id);
    ```
*   **Placement Query (Last 7 Days)**:
    ```sql
    SELECT notification_id, type, title, message, priority, created_at
    FROM notifications WHERE type = 'Placement' AND created_at >= NOW() - INTERVAL '7 days' ORDER BY created_at DESC;
    ```

---

## Stage 4 — Performance Improvements

*   **Pagination (Offset vs Cursor)**: Offset pagination suffers at high offsets; Cursor uses a stable index pointer ($O(1)$ lookup) for scrolling feeds.
*   **Caching (Redis / API)**: Redis caches user unread badges in RAM; reverse proxies/CDNs cache static global announcements.
*   **Compression**: Gzip/Brotli compression shrinks JSON sizes, reducing network transit times.
*   **Throttling & Checksums**: Rate limiting blocks API spam; ETags check validation hashes to return `304 Not Modified` and skip payloads.
*   **Connection Pooling**: PgBouncer pools active DB sockets to prevent connection exhaustion under high concurrency.

---

## Stage 5 — Notify All (High Scale Design)

Sending 50,000 notifications in a sequential block is slow and prone to timeout failures. A decoupled queue design is used:

*   **Transactional Outbox**: Notifications and target recipient jobs are saved atomically into an `outbox` table in a single SQL transaction.
*   **Message Broker (RabbitMQ)**: A relay daemon polls the outbox and publishes events to RabbitMQ queues (`email.queue`, `push.queue`).
*   **Workers**: Separate consumer microservices process the email and push notification tasks asynchronously.
*   **Idempotency**: Workers use a Redis cache key check (`idempotency:notifId:studentId`) to prevent sending duplicate notifications.
*   **Retry & DLQ**: Workers retry on network timeouts using exponential backoff. Continuous failures are routed to a Dead Letter Queue (DLQ).
