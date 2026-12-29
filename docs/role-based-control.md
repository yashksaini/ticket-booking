# Role-Based Access Control (RBAC)

## Overview

This application uses **Role-Based Access Control (RBAC)** to restrict access to routes and features based on the authenticated user's role.

Available roles:

```ts
user;
admin;
```

## Access control flow

![React checks the profile role for page access. Express verifies the JWT for both requests and requires the admin role for event creation.](./media/role-based-control.svg)

The server checks API requests independently of the page layout. Both roles can submit a booking, but only an admin can create an event.

---

# Backend Implementation

## JWT Payload

When a user logs in, the JWT contains both the user's ID and role.

```ts
{
  userId: user._id,
  role: user.role
}
```

This allows the backend to determine the user's permissions without additional database queries for every request.

---

## Authentication Middleware

The authentication middleware:

1. Reads the JWT token from the Authorization header.
2. Verifies the token.
3. Extracts the payload.
4. Attaches the user information to the request.

Example:

```ts
req.user = {
  userId: "...",
  role: "admin",
};
```

Protected routes must always use the authentication middleware first.

---

## Authorization Middleware

The authorization middleware checks whether the authenticated user has permission to access a route.

Example:

```ts
authorizeMiddleware("admin");
```

Flow:

```text
Request
   ↓
Authentication Middleware
   ↓
JWT Verified
   ↓
Authorization Middleware
   ↓
Controller
```

If the user's role is not allowed:

```json
{
  "success": false,
  "message": "Forbidden"
}
```

Response Status:

```text
403 Forbidden
```

---

## Route Protection Examples

### Admin Routes

```ts
router.post(
  "/create", // POST /api/events/create
  authMiddleware,
  authorizeMiddleware("admin"),
  createEventController,
);
```

Only administrators can access these routes.

---

### Booking Routes

```ts
router.post(
  "/create", // POST /api/bookings/create
  authMiddleware,
  createBookingController,
);
```

The booking route requires a valid token and accepts both `user` and `admin` roles.

---

# Frontend Implementation

## User State

The authenticated user is stored inside Redux.

Example:

```ts
{
  id: "...",
  name: "Yash",
  role: "admin"
}
```

The role is used to determine which layouts and pages can be accessed.

---

# Admin Layout

The AdminLayout protects all admin pages.

Responsibilities:

1. Verify the user is authenticated.
2. Verify the user role is `admin`.
3. Redirect unauthorized users.

Example:

```ts
if (!user || user.role !== "admin") {
  return <Navigate to="/login" replace />;
}
```

Accessible Routes:

```text
/admin/dashboard
/admin/events
/admin/bookings
```

---

# Private Layout

The PrivateLayout protects normal user pages.

Responsibilities:

1. Verify authentication.
2. Verify the user role is `user`.
3. Redirect unauthorized users.

Example:

```ts
if (!user || user.role !== "user") {
  return <Navigate to="/login" replace />;
}
```

Accessible Routes:

```text
/app/dashboard
/app/events
/app/my-bookings
```

---

# Route Structure

```text
/
├── login
├── register
│
├── app
│   ├── dashboard
│   ├── events
│   └── my-bookings
│
└── admin
    ├── dashboard
    ├── events
    └── bookings
```

---

# Security Notes

Frontend route protection improves user experience but is not a security mechanism.

Always enforce permissions on the backend using:

```ts
authMiddleware;
authorizeMiddleware;
```

A direct API request bypasses the layout checks. Each endpoint that requires a specific role must enforce it with `authorizeMiddleware` after `authMiddleware`.

---

# Summary

Authentication determines:

```text
Who is the user?
```

Authorization determines:

```text
What is the user allowed to do?
```
