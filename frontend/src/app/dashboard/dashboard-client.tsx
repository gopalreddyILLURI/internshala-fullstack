"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { clientApi } from "@/lib/api/client";
import type { Task, TaskStatus } from "@/types/task";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

type ApiTaskResponse = {
  data: {
    tasks?: Task[];
    task?: Task;
  };
};

const statusOptions: TaskStatus[] = ["pending", "in_progress", "completed"];

function statusLabel(status: TaskStatus) {
  if (status === "in_progress") return "In Progress";
  if (status === "completed") return "Completed";
  return "Pending";
}

export function DashboardClient() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [filter, setFilter] = useState<"" | TaskStatus>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<TaskStatus>("pending");

  const hasTasks = useMemo(() => tasks.length > 0, [tasks]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const response = await clientApi.get<ApiTaskResponse>("/tasks", {
        params: filter ? { status: filter } : undefined
      });
      setTasks(response.data.data.tasks || []);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to fetch tasks" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await clientApi.post("/tasks", { title, description, status });
      setTitle("");
      setDescription("");
      setStatus("pending");
      setMessage({ type: "success", text: "Task created successfully" });
      await loadTasks();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to create task" });
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditStatus(task.status);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditStatus("pending");
  };

  const saveEdit = async (id: string) => {
    setMessage(null);

    try {
      await clientApi.patch(`/tasks/${id}`, {
        title: editTitle,
        description: editDescription,
        status: editStatus
      });
      setMessage({ type: "success", text: "Task updated successfully" });
      cancelEdit();
      await loadTasks();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to update task" });
    }
  };

  const removeTask = async (id: string) => {
    setMessage(null);
    try {
      await clientApi.delete(`/tasks/${id}`);
      setMessage({ type: "success", text: "Task deleted successfully" });
      await loadTasks();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to delete task" });
    }
  };

  const handleLogout = async () => {
    await clientApi.post("/auth/logout");
    router.push("/login");
    router.refresh();
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage your tasks</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      </header>

      {message ? <Alert variant={message.type === "error" ? "destructive" : "success"}>{message.text}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle>Create Task</CardTitle>
          <CardDescription>Add a new task to your list</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={handleCreateTask}>
            <Input
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
            />
            <Textarea
              placeholder="Task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
            />
            <div className="flex items-center gap-3">
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
              >
                {statusOptions.map((value) => (
                  <option key={value} value={value}>
                    {statusLabel(value)}
                  </option>
                ))}
              </select>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Create"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tasks</CardTitle>
          <CardDescription>View and update your tasks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value as "" | TaskStatus)}
            >
              <option value="">All statuses</option>
              {statusOptions.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
          </div>

          {loading ? <p className="text-sm text-muted-foreground">Loading tasks...</p> : null}
          {!loading && !hasTasks ? <p className="text-sm text-muted-foreground">No tasks found.</p> : null}

          <div className="space-y-3">
            {tasks.map((task) => {
              const isEditing = editingId === task.id;

              return (
                <div key={task.id} className="rounded-md border bg-background p-4">
                  {!isEditing ? (
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-medium">{task.title}</h3>
                        <Badge>{statusLabel(task.status)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{task.description || "No description"}</p>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => beginEdit(task)}>
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => removeTask(task.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                      <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                      <div className="flex items-center gap-2">
                        <select
                          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
                        >
                          {statusOptions.map((value) => (
                            <option key={value} value={value}>
                              {statusLabel(value)}
                            </option>
                          ))}
                        </select>
                        <Button size="sm" onClick={() => saveEdit(task.id)}>
                          Save
                        </Button>
                        <Button variant="outline" size="sm" onClick={cancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
