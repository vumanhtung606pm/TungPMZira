"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ThemeBackground from "@/components/ThemeBackground";

type Project = {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
};

type Task = {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assignee_id: number | null;
  created_at: string;
  updated_at: string;
};

type User = {
  id: number;
  name: string;
  email: string;
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [updatingTask, setUpdatingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] =
    useState<number | null>(null);
  const [dragOverStatus, setDragOverStatus] =
    useState<string | null>(null);

  const [deleteTaskConfirm, setDeleteTaskConfirm] =
    useState<Task | null>(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState("TODO");
  const [taskPriority, setTaskPriority] = useState("MEDIUM");
  const [taskAssigneeId, setTaskAssigneeId] =
    useState<number | null>(null);

  const [showCreateTaskForm, setShowCreateTaskForm] =
    useState(false);

  const [creatingTask, setCreatingTask] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] =
    useState("");
  const [newTaskStatus, setNewTaskStatus] =
    useState("TODO");
  const [newTaskPriority, setNewTaskPriority] =
    useState("MEDIUM");
  const [newTaskAssigneeId, setNewTaskAssigneeId] =
    useState<number | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      const token = localStorage.getItem("token");


      if (!token) {
        router.push("/login");
        return;
      }


      try {
        const response = await fetch(
          `http://localhost:4000/projects/${params.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch project"
          );
        }

        setProject(data);
        const tasksResponse = await fetch(
          `http://localhost:4000/tasks?projectId=${params.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const tasksData = await tasksResponse.json();

        if (!tasksResponse.ok) {
          throw new Error(
            tasksData.message || "Failed to fetch tasks"
          );
        }

        setTasks(tasksData);
        const usersResponse = await fetch(
          "http://localhost:4000/users",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const usersData = await usersResponse.json();

        if (!usersResponse.ok) {
          throw new Error(
            usersData.message || "Failed to fetch users"
          );
        }

        setUsers(usersData);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };


    fetchProject();
  }, [params.id, router]);

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description || "");
    setTaskStatus(task.status);
    setTaskPriority(task.priority);
    setTaskAssigneeId(task.assignee_id);
  };

  const handleUpdateTask = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (!editingTask) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!taskTitle.trim()) {
      return;
    }

    setUpdatingTask(true);

    try {
      const response = await fetch(
        `http://localhost:4000/tasks/${editingTask.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            projectId: editingTask.project_id,
            title: taskTitle.trim(),
            description: taskDescription.trim() || null,
            status: taskStatus,
            priority: taskPriority,
            assigneeId: taskAssigneeId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update task"
        );
      }

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === data.id ? data : task
        )
      );

      setEditingTask(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setUpdatingTask(false);
    }
  };

  const handleCreateTask = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!newTaskTitle.trim()) {
      return;
    }

    setCreatingTask(true);

    try {
      const response = await fetch(
        "http://localhost:4000/tasks",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            projectId: project!.id,
            title: newTaskTitle.trim(),
            description:
              newTaskDescription.trim() || null,
            status: newTaskStatus,
            priority: newTaskPriority,
            assigneeId: newTaskAssigneeId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to create task"
        );
      }

      setTasks((currentTasks) => [
        ...currentTasks,
        data,
      ]);

      setNewTaskTitle("");
      setNewTaskDescription("");
      setNewTaskStatus("TODO");
      setNewTaskPriority("MEDIUM");
      setNewTaskAssigneeId(null);
      setShowCreateTaskForm(false);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setCreatingTask(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskConfirm) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingTaskId(deleteTaskConfirm.id);

    try {
      const response = await fetch(
        `http://localhost:4000/tasks/${deleteTaskConfirm.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete task"
        );
      }

      setTasks((currentTasks) =>
        currentTasks.filter(
          (task) => task.id !== deleteTaskConfirm.id
        )
      );

      setDeleteTaskConfirm(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setDeletingTaskId(null);
    }
  };

  if (loading) {
    return (
      <main className="relative isolate min-h-screen overflow-hidden bg-[#08060d] p-8 text-white">
        <ThemeBackground />
        <p className="relative z-10">Loading...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative isolate min-h-screen overflow-hidden bg-[#08060d] p-8 text-white">
        <ThemeBackground />
        <p className="relative z-10 text-red-400">{error}</p>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="relative isolate min-h-screen overflow-hidden bg-[#08060d] p-8 text-white">
        <ThemeBackground />
        <p className="relative z-10">Project not found</p>
      </main>
    );
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#08060d] p-8 text-white">
      <ThemeBackground />
      <div className="relative z-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push("/?tab=projects")}
          aria-label="Back to projects"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 text-white/75 transition hover:border-white/60 hover:bg-white/10 hover:text-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 12H5m0 0 7 7m-7-7 7-7"
            />
          </svg>
        </button>
        <h1 className="text-3xl font-bold">
          {project.name}
        </h1>
      </div>

      <p className="mt-4 text-white/55">
        {project.description || "No description"}
      </p>

      <div className="mt-6 text-sm text-white/40">
        Project ID: {project.id}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Task Board
            </h2>

            <button
              type="button"
              onClick={() => setShowCreateTaskForm(true)}
              className="rounded-xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 transition hover:brightness-110"
            >
              + New Task
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {["TODO", "IN_PROGRESS", "DONE"].map((status) => {
              const statusTasks = tasks.filter(
                (task) => task.status === status
              );

              return (
                <div
                  key={status}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverStatus(status);
                  }}
                  onDragLeave={() => {
                    setDragOverStatus(null);
                  }}
                  onDrop={async (event) => {
                    event.preventDefault();

                    const taskId = Number(
                      event.dataTransfer.getData("taskId")
                    );

                    setDragOverStatus(null);

                    if (!taskId) {
                      return;
                    }

                    const task = tasks.find(
                      (item) => item.id === taskId
                    );

                    if (!task || task.status === status) {
                      return;
                    }

                    const token = localStorage.getItem("token");

                    if (!token) {
                      router.push("/login");
                      return;
                    }

                    try {
                      const response = await fetch(
                        `http://localhost:4000/tasks/${taskId}`,
                        {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({
                            projectId: task.project_id,
                            title: task.title,
                            description: task.description,
                            status,
                            priority: task.priority,
                            assigneeId: task.assignee_id,
                          }),
                        }
                      );

                      const data = await response.json();

                      if (!response.ok) {
                        throw new Error(
                          data.message || "Failed to update task status"
                        );
                      }

                      setTasks((currentTasks) =>
                        currentTasks.map((item) =>
                          item.id === taskId ? data : item
                        )
                      );
                    } catch (error) {
                      setError(
                        error instanceof Error
                          ? error.message
                          : "Something went wrong"
                      );
                    }
                  }}
                  className={`rounded-2xl border p-4 transition ${dragOverStatus === status
                    ? "border-white/60 bg-violet-500/10 shadow-[0_0_24px_rgba(168,85,247,0.12)]"
                    : "border-white/30 bg-[#100d17]/75 backdrop-blur-xl"
                    }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      {status === "TODO"
                        ? "To do"
                        : status === "IN_PROGRESS"
                          ? "In progress"
                          : "Done"}
                    </h3>

                    <span className="text-2xl leading-none font-semibold text-white/70">
                      {statusTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {statusTasks.length === 0 ? (
                      <p className="text-base text-white/40">
                        No tasks
                      </p>
                    ) : (
                      statusTasks.map((task) => {
                        const priorityLevel =
                          task.priority.toUpperCase() === "HIGH"
                            ? 3
                            : task.priority.toUpperCase() === "MEDIUM"
                              ? 2
                              : 1;
                        const priorityColor =
                          priorityLevel === 3
                            ? "text-red-400"
                            : priorityLevel === 2
                              ? "text-amber-300"
                              : "text-emerald-400";

                        return (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={(event) => {
                              event.dataTransfer.setData(
                                "taskId",
                                String(task.id)
                              );
                            }}
                            onClick={() => openEditTask(task)}
                            className="cursor-pointer rounded-xl border border-white/25 bg-black/25 p-4 transition hover:border-white/55 hover:bg-violet-950/25"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="text-lg font-medium">
                                {task.title}
                              </h4>

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setDeleteTaskConfirm(task);
                                }}
                                disabled={deletingTaskId === task.id}
                                className="rounded-lg border border-red-400/40 bg-red-500/10 px-2 py-0.5 text-base leading-none font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-500/20 hover:text-red-200 disabled:opacity-50"
                              >
                                {deletingTaskId === task.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>

                            <p className="mt-2 text-base text-white/55">
                              {task.description || "No description"}
                            </p>

                            <div className={`mt-3 flex items-center gap-2 text-sm text-white/55`}>
                              <span>Priority:</span>
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                className={`h-5 w-5 ${priorityColor}`}
                              >
                                <rect
                                  x="3"
                                  y="14"
                                  width="4"
                                  height="7"
                                  rx="1"
                                  fill="currentColor"
                                  opacity={priorityLevel >= 1 ? 1 : 0.25}
                                />
                                <rect
                                  x="10"
                                  y="9"
                                  width="4"
                                  height="12"
                                  rx="1"
                                  fill="currentColor"
                                  opacity={priorityLevel >= 2 ? 1 : 0.25}
                                />
                                <rect
                                  x="17"
                                  y="4"
                                  width="4"
                                  height="17"
                                  rx="1"
                                  fill="currentColor"
                                  opacity={priorityLevel >= 3 ? 1 : 0.25}
                                />
                              </svg>
                              <span className={priorityColor}>
                                {task.priority.charAt(0).toUpperCase() +
                                  task.priority.slice(1).toLowerCase()}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {deleteTaskConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl">
            <h2 className="text-xl font-semibold">
              Delete Task?
            </h2>

            <p className="mt-3 text-sm text-white/50">
              Are you sure you want to delete "
              {deleteTaskConfirm.title}"?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTaskConfirm(null)}
                className="rounded-xl px-4 py-2 text-sm text-white/60 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteTask}
                disabled={deletingTaskId !== null}
                className="rounded-xl bg-red-500 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {deletingTaskId !== null
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      {showCreateTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-lg rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Create Task
              </h2>

              <button
                type="button"
                onClick={() =>
                  setShowCreateTaskForm(false)
                }
                className="text-white/40 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm text-white/60">
                  Title
                </label>

                <input
                  value={newTaskTitle}
                  onChange={(event) =>
                    setNewTaskTitle(event.target.value)
                  }
                  placeholder="Enter task title"
                  className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white outline-none focus:border-white/60"
                />
              </div>

              <div>
                <label className="text-sm text-white/60">
                  Description
                </label>

                <textarea
                  value={newTaskDescription}
                  onChange={(event) =>
                    setNewTaskDescription(
                      event.target.value
                    )
                  }
                  rows={3}
                  placeholder="Enter task description"
                  className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white outline-none focus:border-white/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60">
                    Status
                  </label>

                  <select
                    value={newTaskStatus}
                    onChange={(event) =>
                      setNewTaskStatus(event.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white focus:border-white/60"
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">
                      In progress
                    </option>
                    <option value="DONE">Done</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-white/60">
                    Priority
                  </label>

                  <select
                    value={newTaskPriority}
                    onChange={(event) =>
                      setNewTaskPriority(
                        event.target.value
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white focus:border-white/60"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Assignee
                  </label>

                  <select
                    value={newTaskAssigneeId ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;

                      setNewTaskAssigneeId(
                        value === "" ? null : Number(value)
                      );
                    }}
                    className="w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white outline-none transition focus:border-white/60"
                  >
                    <option value="">Unassigned</option>

                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} — {user.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  setShowCreateTaskForm(false)
                }
                className="rounded-xl px-4 py-2 text-sm text-white/60 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  creatingTask || !newTaskTitle.trim()
                }
                className="rounded-xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 disabled:opacity-50"
              >
                {creatingTask
                  ? "Creating..."
                  : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}


      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleUpdateTask}
            className="w-full max-w-lg rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Edit Task
              </h2>

              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="text-white/40 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm text-white/60">
                  Title
                </label>

                <input
                  value={taskTitle}
                  onChange={(event) =>
                    setTaskTitle(event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white outline-none focus:border-white/60"
                />
              </div>

              <div>
                <label className="text-sm text-white/60">
                  Description
                </label>

                <textarea
                  value={taskDescription}
                  onChange={(event) =>
                    setTaskDescription(event.target.value)
                  }
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white outline-none focus:border-white/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60">
                    Status
                  </label>

                  <select
                    value={taskStatus}
                    onChange={(event) =>
                      setTaskStatus(event.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white focus:border-white/60"
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">
                      In progress
                    </option>
                    <option value="DONE">Done</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-white/60">
                    Priority
                  </label>

                  <select
                    value={taskPriority}
                    onChange={(event) =>
                      setTaskPriority(event.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white focus:border-white/60"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-white/70">
                    Assignee
                  </label>

                  <select
                    value={taskAssigneeId ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;

                      setTaskAssigneeId(
                        value === "" ? null : Number(value)
                      );
                    }}
                    className="w-full rounded-xl border border-white/20 bg-[#181818] px-4 py-3 text-white focus:border-white/60"
                  >
                    <option value="">Unassigned</option>

                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} — {user.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-xl px-4 py-2 text-sm text-white/60 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={updatingTask}
                className="rounded-xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 disabled:opacity-50"
              >
                {updatingTask ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </main>
  );
}