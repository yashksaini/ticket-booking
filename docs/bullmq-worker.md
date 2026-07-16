# BullMQ Worker Separation

## Why Separate Workers?

Initially, the API server and worker run in the same process:

```text id="h68h0a"
Node Process

├── API
└── Worker
```

Problem:

```text id="jlfym8"
API Crash
   ↓
Worker Stops
```

Both services go down together.

---

## Better Architecture

Run the API and Worker as separate processes.

```text id="zdyk92"
Process 1

API Server

----------------

Process 2

Worker
```

Benefits:

- API can restart independently
- Worker can restart independently
- Better scalability
- Closer to production architecture

---

# Folder Structure

```text id="u7g4wd"
src

index.ts
worker.ts

workers/
└── email.worker.ts

queues/
└── email.queue.ts
```

---

# Responsibilities

## API Server

Responsible for:

```text id="3q6vzi"
Authentication
CRUD Operations
Creating Bookings
Adding Jobs To Queue
```

Example:

```ts id="lm7q1d"
await emailQueue.add(...)
```

The API acts as the Producer.

---

## Worker

Responsible for:

```text id="g73dnf"
Listening To Queue
Processing Jobs
Sending Emails
Updating Booking Status
```

The Worker acts as the Consumer.

---

# Important Things To Remember

## 1. Load Environment Variables

Worker runs in a separate Node process.

```ts id="j2q4mw"
import "./config/env";
```

Without this:

```text id="4fbd7n"
process.env = undefined
```

---

## 2. Connect MongoDB Again

Worker does not share API connections.

```ts id="h4gx5w"
await connectDatabase();
```

Without this:

```text id="qozqfw"
Mongoose buffering timeout
```

errors occur.

---

## 3. Redis Must Be Connected

Both processes require Redis.

```text id="ekibzc"
API Server
   ↓
Redis

Worker
   ↓
Redis
```

This is normal.

---

## 4. Do Not Import Worker In Server

Wrong:

```ts id="c95h3n"
import "./workers/email.worker";
```

Correct:

```text id="y0o6o4"
server.ts

Express Only
```

```text id="hhuxxt"
worker.ts

Workers Only
```

---

## 5. Queue File Is Allowed In API

This is expected:

```ts id="3icqjq"
import { emailQueue } from "../queues/email.queue";
```

because the API needs to add jobs.

Seeing:

```text id="4dmydw"
EMAIL QUEUE FILE LOADED
```

inside the API server is normal.

---

# Running Locally

Terminal 1:

```bash id="lmwbcm"
npm run dev
```

Starts:

```text id="t79xt0"
API Server
```

---

Terminal 2:

```bash id="qdxncf"
npm run worker
```

Starts:

```text id="5t5d4j"
BullMQ Worker
```

---

# Final Architecture

```text id="c0p7wa"
User
  ↓

API Server
(Producer)

  ↓

Redis Queue

  ↓

Worker
(Consumer)

  ↓

Send Email
```

This is the standard BullMQ production pattern used for background jobs.
