# Project 4: Event Ticket Booking

## Project Goal

Build a simple event booking system while learning how background jobs and queue-based processing work in production applications.

The primary focus of this project was not ticket booking itself, but understanding how to move slow operations out of API requests using BullMQ and Redis.

---

# Skills Learned

## 1. BullMQ

### What I Learned

- Creating queues
- Adding jobs to queues
- Processing jobs using workers
- Job lifecycle (Waiting → Active → Completed)
- Producer and Consumer architecture

### Outcome

Able to build and manage background job processing systems.

---

## 2. Background Job Processing

### What I Learned

- Why slow tasks should not run inside API requests
- Moving email sending to background workers
- Returning API responses instantly while processing tasks later
- Decoupling business operations from user requests

### Outcome

Able to design responsive APIs that remain fast even when performing expensive operations.

---

## 3. Redis Queues

### What I Learned

- Using Redis as queue storage
- How BullMQ stores jobs inside Redis
- Queue persistence and job handling
- Relationship between Producer, Queue, and Worker

### Outcome

Able to use Redis for more than caching and understand queue-based architectures.

---

## 4. Worker Processes

### What I Learned

- Running workers as separate Node.js processes
- Connecting workers independently to MongoDB and Redis
- Separating API servers from job processors
- Managing dedicated worker entry points

### Outcome

Able to structure applications using independent background workers similar to production systems.

---

## 5. Retry Mechanisms

### What I Learned

- Automatic job retries
- Retry attempts configuration
- Exponential backoff strategies
- Handling temporary failures without manual intervention

### Outcome

Able to build more reliable systems that recover automatically from transient errors.

---

## 6. Queue Architecture

### What I Learned

- Producer → Queue → Worker pattern
- Asynchronous system design
- How modern applications process emails and notifications
- Why queues improve scalability and reliability

### Outcome

Able to understand and implement one of the most common backend architectural patterns.

---

# Project Flow

```text id="vq0b3g"
User Books Event
        ↓
Create Booking
        ↓
Add Job To Queue
        ↓
Return Success

====================

Worker Picks Job
        ↓
Send Email
        ↓
Update Booking Status
        ↓
Mark Job Complete
```

---

# Key Takeaway

This project introduced asynchronous processing and queue-based architectures.

Instead of doing everything inside a request:

```text id="85y8ly"
Request
   ↓
Heavy Task
   ↓
Response
```

I learned how to use:

```text id="vjq1kt"
Request
   ↓
Queue
   ↓
Response

----------------

Worker
   ↓
Heavy Task
```

This is the same architecture used by modern applications for emails, notifications, reports, media processing, and other background tasks.
