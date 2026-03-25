import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const router = Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DATA = path.join(process.cwd(), "src", "data");

function read<T>(file: string): T[] {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8")) as T[];
}

function write(file: string, data: unknown): void {
  fs.writeFileSync(path.join(DATA, file), JSON.stringify(data, null, 2));
}

function ok<T>(res: Response, data: T, status = 200, meta?: object) {
  res.status(status).json({ success: true, data, error: null, ...(meta ? { meta } : {}) });
}

function fail(res: Response, message: string, status = 400) {
  res.status(status).json({ success: false, data: null, error: message });
}

// ---------------------------------------------------------------------------
// GET /health
// ---------------------------------------------------------------------------

router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString(), version: "1.0.0" });
});

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

router.get("/users", (_req, res) => {
  ok(res, read("users.json"));
});

router.get("/users/:id", (req, res) => {
  const user = read<{ id: string }>("users.json").find(u => u.id === req.params.id);
  if (!user) return fail(res, "User not found", 404);
  ok(res, user);
});

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

router.get("/tasks", (req: Request, res: Response) => {
  let tasks = read<Record<string, unknown>>("tasks.json");
  const { status, priority, assignedUserId } = req.query as Record<string, string | undefined>;
  if (status)         tasks = tasks.filter(t => t.status === status);
  if (priority)       tasks = tasks.filter(t => t.priority === priority);
  if (assignedUserId) tasks = tasks.filter(t => t.assignedUserId === assignedUserId);
  ok(res, tasks, 200, { total: tasks.length });
});

router.get("/tasks/:id", (req, res) => {
  const task = read<{ id: string }>("tasks.json").find(t => t.id === req.params.id);
  if (!task) return fail(res, "Task not found", 404);
  ok(res, task);
});

router.post("/tasks", (req: Request, res: Response) => {
  const { title, description, priority, assignedUserId, estimatedCompletionDate } = req.body as Record<string, string>;
  if (!title?.trim()) return fail(res, "Task title is required");
  if (!estimatedCompletionDate) return fail(res, "Estimated completion date is required");
  if (new Date(estimatedCompletionDate) < new Date(new Date().toDateString())) {
    return fail(res, "Estimated completion date cannot be in the past");
  }
  const tasks = read<Record<string, unknown>>("tasks.json");
  const now = new Date().toISOString();
  const task = {
    id: randomUUID(),
    title: title.trim(),
    description: description?.trim() ?? "",
    priority: priority ?? "MEDIUM",
    status: "TO_DO",
    assignedUserId: assignedUserId ?? null,
    estimatedCompletionDate,
    completedAt: null,
    createdBy: "system",
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(task);
  write("tasks.json", tasks);
  ok(res, task, 201);
});

// PATCH /tasks/:id/status  (UC-004)
router.patch("/tasks/:id/status", (req: Request, res: Response) => {
  const tasks = read<Record<string, unknown> & { id: string; status: string; completedAt: string | null }>("tasks.json");
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return fail(res, "Task not found", 404);

  const { status, note } = req.body as { status: string; note?: string };

  const ALLOWED: Record<string, string[]> = {
    TO_DO:       ["IN_PROGRESS"],
    IN_PROGRESS: ["COMPLETED", "BLOCKED"],
    BLOCKED:     ["IN_PROGRESS"],
    COMPLETED:   [],
  };

  const current = tasks[idx].status as string;
  if (!ALLOWED[current]?.includes(status)) {
    return fail(res, `Status change from ${current} to ${status} is not permitted`);
  }

  const now = new Date().toISOString();
  tasks[idx] = {
    ...tasks[idx],
    status,
    completedAt: status === "COMPLETED" ? now : tasks[idx].completedAt,
    updatedAt: now,
  };
  write("tasks.json", tasks);

  // Append history record
  const history = read<Record<string, unknown>>("task_status_history.json");
  history.push({
    id: randomUUID(),
    taskId: req.params.id,
    previousStatus: current,
    newStatus: status,
    changedBy: "system",
    changedAt: now,
    note: note ?? null,
  });
  write("task_status_history.json", history);

  ok(res, tasks[idx]);
});

// GET /tasks/:id/dependencies  (UC-003)
router.get("/tasks/:id/dependencies", (req, res) => {
  const deps = read<{ taskId: string }>("task_dependencies.json").filter(
    d => d.taskId === req.params.id
  );
  ok(res, deps);
});

// GET /tasks/:id/history  (UC-004)
router.get("/tasks/:id/history", (req, res) => {
  const history = read<{ taskId: string }>("task_status_history.json").filter(
    h => h.taskId === req.params.id
  );
  ok(res, history);
});

export default router;
