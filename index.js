const express = require("express");
const app = express();
const PORT = 3000;

// ─── In-memory data store ────────────────────────────────────────────────────
let users = [];
let nextId = 1;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const now = () => new Date().toISOString();

const respond = (res, statusCode, message, extra = {}) =>
  res.status(statusCode).json({ message, time: now(), ...extra });

// ─── Built-in middleware ──────────────────────────────────────────────────────
app.use(express.json());

// ─── Custom logging middleware ────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`Request received at: ${now()}`);
  console.log(`${req.method} ${req.url}`);
  next();
});

// ─── Root route ───────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  respond(res, 200, "Server Running");
});

// ─── GET /users — return all users ───────────────────────────────────────────
app.get("/users", (_req, res) => {
  respond(res, 200, "Users fetched successfully", { users });
});

// ─── GET /users/:id — return a single user (bonus) ───────────────────────────
app.get("/users/:id", (req, res) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) return respond(res, 404, "User not found");
  respond(res, 200, "User fetched successfully", { user });
});

// ─── POST /users — add a new user ────────────────────────────────────────────
app.post("/users", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email)
    return respond(res, 400, "Name and email are required");

  const duplicate = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (duplicate)
    return respond(res, 409, "A user with this email already exists");

  const user = { id: nextId++, name, email };
  users.push(user);
  respond(res, 201, "User created successfully", { user });
});

// ─── DELETE /users/:id — remove a user ───────────────────────────────────────
app.delete("/users/:id", (req, res) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index === -1) return respond(res, 404, "User not found");

  const [deleted] = users.splice(index, 1);
  respond(res, 200, "User deleted successfully", { user: deleted });
});

// ─── POST /login — basic authentication ──────────────────────────────────────
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "1234";

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return respond(res, 400, "All fields required");

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD)
    return respond(res, 200, "Login Success");

  respond(res, 401, "Invalid Credentials");
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
