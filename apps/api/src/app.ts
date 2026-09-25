import express from "express";

import { readAccessToken, signAccessToken } from "./auth/token.js";
import { serializeRoom, RoomStore } from "./store/room-store.js";
import { serializeUser, UserStore } from "./store/user-store.js";

export type AppOptions = {
  store?: UserStore;
  roomStore?: RoomStore;
  jwtSecret: Uint8Array;
};

function bearer(header: string | undefined): string | undefined {
  if (!header?.startsWith("Bearer ")) {
    return undefined;
  }
  return header.slice("Bearer ".length).trim();
}

export function createApp(options: AppOptions) {
  const store = options.store ?? new UserStore();
  const roomStore = options.roomStore ?? new RoomStore();
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ name: "relay-api", status: "ok" });
  });

  app.post("/auth/register", async (req, res) => {
    try {
      const displayName =
        typeof req.body?.displayName === "string" ? req.body.displayName : "";
      const password =
        typeof req.body?.password === "string" ? req.body.password : "";
      const user = await store.register(displayName, password);
      const token = await signAccessToken(user.id, options.jwtSecret);
      res.status(201).json({ token, user: serializeUser(user) });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "invalid registration",
      });
    }
  });

  app.post("/auth/login", async (req, res) => {
    const displayName =
      typeof req.body?.displayName === "string" ? req.body.displayName : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";
    const user = await store.authenticate(displayName, password);
    if (!user) {
      res.status(401).json({ error: "invalid credentials" });
      return;
    }
    const token = await signAccessToken(user.id, options.jwtSecret);
    res.json({ token, user: serializeUser(user) });
  });

  async function currentUser(req: express.Request) {
    const token = bearer(req.headers.authorization);
    if (!token) {
      return undefined;
    }
    const userId = await readAccessToken(token, options.jwtSecret);
    if (!userId) {
      return undefined;
    }
    return store.get(userId);
  }

  app.get("/users/me", async (req, res) => {
    const user = await currentUser(req);
    if (!user) {
      res.status(401).json({ error: "missing token" });
      return;
    }
    res.json(serializeUser(user));
  });

  app.get("/users", (_req, res) => {
    res.json(store.list().map(serializeUser));
  });

  app.get("/users/:id", (req, res) => {
    const user = store.get(req.params.id);
    if (!user) {
      res.status(404).json({ error: "user not found" });
      return;
    }
    res.json(serializeUser(user));
  });

  app.post("/users", (req, res) => {
    try {
      const displayName =
        typeof req.body?.displayName === "string" ? req.body.displayName : "";
      const user = store.create(displayName);
      res.status(201).json(serializeUser(user));
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "invalid user",
      });
    }
  });

  app.post("/rooms", async (req, res) => {
    const user = await currentUser(req);
    if (!user) {
      res.status(401).json({ error: "missing token" });
      return;
    }
    try {
      const name = typeof req.body?.name === "string" ? req.body.name : "";
      const room = roomStore.create(name, user.id);
      res.status(201).json(serializeRoom(room));
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "invalid room",
      });
    }
  });

  app.get("/rooms", (_req, res) => {
    res.json(roomStore.list().map(serializeRoom));
  });

  app.get("/rooms/:id", (req, res) => {
    const room = roomStore.get(req.params.id);
    if (!room) {
      res.status(404).json({ error: "room not found" });
      return;
    }
    res.json(serializeRoom(room));
  });

  app.patch("/rooms/:id", async (req, res) => {
    const user = await currentUser(req);
    if (!user) {
      res.status(401).json({ error: "missing token" });
      return;
    }
    try {
      const name = typeof req.body?.name === "string" ? req.body.name : "";
      const room = roomStore.update(req.params.id, user.id, name);
      res.json(serializeRoom(room));
    } catch (error) {
      const message = error instanceof Error ? error.message : "invalid room";
      const status = message === "room not found" ? 404 : 400;
      res.status(status).json({ error: message });
    }
  });

  app.delete("/rooms/:id", async (req, res) => {
    const user = await currentUser(req);
    if (!user) {
      res.status(401).json({ error: "missing token" });
      return;
    }
    try {
      roomStore.delete(req.params.id, user.id);
      res.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : "invalid room";
      const status = message === "room not found" ? 404 : 400;
      res.status(status).json({ error: message });
    }
  });

  return app;
}
