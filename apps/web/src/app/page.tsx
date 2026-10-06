"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThemeBackground from "@/components/ThemeBackground";
import InteractiveDonutChart from "@/components/InteractiveDonutChart";

type Project = {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
  total_task_count: number;
  done_task_count: number;
  low_priority_task_count: number;
  medium_priority_task_count: number;
  high_priority_task_count: number;
};

type CurrentUser = {
  id: number;
  name: string;
  email: string;
};

type UserTaskCount = {
  id: number;
  name: string;
  task_count: number;
};

type UserRecord = {
  id: number;
  name: string;
  email: string;
  created_at: string;
  task_count: number;
};

type Toast = {
  id: number;
  message: string;
  type: "error" | "success";
};

type Particle = {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  velocity: number;
  rotation: number;
};

export default function Home() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [userTaskCounts, setUserTaskCounts] = useState<UserTaskCount[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeTab, setActiveTab] = useState<"projects" | "dashboard" | "users">("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [updating, setUpdating] = useState(false);
  const [deletingProjectId, setDeletingProjectId] =
    useState<number | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: (() => void) | null;
  }>({
    open: false,
    title: "",
    message: "",
    confirmLabel: "Confirm",
    onConfirm: null,
  });

  const openConfirm = (
    options: {
      title: string;
      message: string;
      confirmLabel?: string;
    },
    onConfirm: () => void
  ) => {
    setConfirmDialog({
      open: true,
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel || "Confirm",
      onConfirm,
    });
  };

  const closeConfirm = () => {
    setConfirmDialog((current) => ({
      ...current,
      open: false,
      onConfirm: null,
    }));
  };

  const CONFETTI_COLORS = [
    "#f43f5e",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
  ];

  const burstConfetti = () => {
    const newParticles: Particle[] = Array.from(
      { length: 40 },
      (_, i) => ({
        id: Date.now() + i + Math.random(),
        x: 0,
        y: 0,
        color:
          CONFETTI_COLORS[
          Math.floor(Math.random() * CONFETTI_COLORS.length)
          ],
        size: 6 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        velocity: 80 + Math.random() * 140,
        rotation: Math.random() * 360,
      })
    );

    setParticles((current) => [...current, ...newParticles]);

    setTimeout(() => {
      const ids = new Set(newParticles.map((p) => p.id));
      setParticles((current) =>
        current.filter((p) => !ids.has(p.id))
      );
    }, 1200);
  };

  const showToast = (
    message: string,
    type: "error" | "success" = "error"
  ) => {
    const id = Date.now() + Math.random();

    setToasts((current) => [...current, { id, message, type }]);

    if (type === "success") {
      burstConfetti();
    }

    setTimeout(() => {
      setToasts((current) =>
        current.filter((toast) => toast.id !== id)
      );
    }, 6000);
  };

  const dismissToast = (id: number) => {
    setToasts((current) =>
      current.filter((toast) => toast.id !== id)
    );
  };

  const fetchProjects = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const storedUser = localStorage.getItem("user");
      const parsedUser: unknown = storedUser
        ? JSON.parse(storedUser)
        : null;

      if (
        !parsedUser ||
        typeof parsedUser !== "object" ||
        !("id" in parsedUser) ||
        typeof parsedUser.id !== "number" ||
        !("name" in parsedUser) ||
        typeof parsedUser.name !== "string" ||
        !("email" in parsedUser) ||
        typeof parsedUser.email !== "string"
      ) {
        throw new Error("Unable to load your account. Please sign in again.");
      }

      setCurrentUser({
        id: parsedUser.id,
        name: parsedUser.name,
        email: parsedUser.email,
      });

      const response = await fetch("http://localhost:4000/projects", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to load projects");
      }

      setProjects(data);

      const usersResponse = await fetch("http://localhost:4000/users");
      const usersData = await usersResponse.json().catch(() => ({}));

      if (!usersResponse.ok) {
        throw new Error(usersData.message || "Failed to load users");
      }

      if (
        !Array.isArray(usersData) ||
        usersData.some(
          (user) =>
            typeof user.id !== "number" ||
            typeof user.name !== "string" ||
            typeof user.email !== "string" ||
            typeof user.created_at !== "string" ||
            typeof user.task_count !== "number" ||
            !Number.isInteger(user.task_count) ||
            user.task_count < 0
        )
      ) {
        throw new Error("The server returned invalid user data.");
      }

      setUsers(usersData);

      const userCountResponse = await fetch(
        "http://localhost:4000/users/count"
      );
      const userCountData = await userCountResponse.json().catch(() => ({}));

      if (!userCountResponse.ok) {
        throw new Error(
          userCountData.message || "Failed to load user count"
        );
      }

      if (
        typeof userCountData.count !== "number" ||
        !Number.isInteger(userCountData.count) ||
        userCountData.count < 0
      ) {
        throw new Error("The server returned an invalid user count.");
      }

      setTotalUsers(userCountData.count);

      const taskCountsResponse = await fetch(
        "http://localhost:4000/users/task-counts"
      );
      const taskCountsData = await taskCountsResponse.json().catch(() => ({}));

      if (!taskCountsResponse.ok) {
        throw new Error(
          taskCountsData.message || "Failed to load user task counts"
        );
      }

      if (
        !Array.isArray(taskCountsData) ||
        taskCountsData.length > 5 ||
        taskCountsData.some(
          (item) =>
            typeof item.id !== "number" ||
            typeof item.name !== "string" ||
            typeof item.task_count !== "number" ||
            !Number.isInteger(item.task_count) ||
            item.task_count < 0
        )
      ) {
        throw new Error("The server returned invalid user task counts.");
      }

      setUserTaskCounts(taskCountsData);
      setError("");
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

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "projects") {
      setActiveTab("projects");
    }
    fetchProjects();
  }, [router]);

  const handleCreateProject = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!projectName.trim()) {
      showToast("Project name is required");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setCreating(true);

    try {
      const user = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      const response = await fetch("http://localhost:4000/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: projectName.trim(),
          description: projectDescription.trim() || null,
          ownerId: user?.id,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to create project");
      }

      setProjects((currentProjects) => [
        {
          ...data,
          total_task_count: 0,
          done_task_count: 0,
          low_priority_task_count: 0,
          medium_priority_task_count: 0,
          high_priority_task_count: 0,
        },
        ...currentProjects,
      ]);

      setProjectName("");
      setProjectDescription("");
      setShowCreateForm(false);
      showToast("Project created successfully", "success");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateProject = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingProject) {
      return;
    }

    if (!editingProject.name.trim()) {
      showToast("Project name is required");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setUpdating(true);

    try {
      const response = await fetch(
        `http://localhost:4000/projects/${editingProject.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingProject.name.trim(),
            description:
              editingProject.description?.trim() || null,
            ownerId: editingProject.owner_id,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update project"
        );
      }

      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === data.id
            ? { ...project, ...data }
            : project
        )
      );

      setEditingProject(null);
      showToast("Project updated successfully", "success");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setUpdating(false);
    }
  };

  const performDeleteProject = async (projectId: number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingProjectId(projectId);

    try {
      const response = await fetch(
        `http://localhost:4000/projects/${projectId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete project"
        );
      }

      setProjects((currentProjects) =>
        currentProjects.filter(
          (project) => project.id !== projectId
        )
      );

      showToast("Project deleted successfully", "success");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setDeletingProjectId(null);
    }
  };

  const handleDeleteProject = (projectId: number) => {
    openConfirm(
      {
        title: "Delete project",
        message:
          "Are you sure you want to delete this project? This action cannot be undone.",
        confirmLabel: "Delete",
      },
      () => performDeleteProject(projectId)
    );
  };

  const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
};

  const projectStats = projects.reduce(
    (stats, project) => {
      stats.totalProjects += 1;
      stats.totalTasks += project.total_task_count;
      stats.lowPriorityTasks += project.low_priority_task_count;
      stats.mediumPriorityTasks += project.medium_priority_task_count;
      stats.highPriorityTasks += project.high_priority_task_count;

      if (
        project.total_task_count > 0 &&
        project.done_task_count === project.total_task_count
      ) {
        stats.doneProjects += 1;
      } else {
        stats.undoneProjects += 1;
      }

      return stats;
    },
    {
      totalProjects: 0,
      doneProjects: 0,
      undoneProjects: 0,
      totalTasks: 0,
      lowPriorityTasks: 0,
      mediumPriorityTasks: 0,
      highPriorityTasks: 0,
    }
  );
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#08060d] text-white">
      <ThemeBackground />
      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 border-r border-white/10 bg-[#100d17]/75 px-5 py-6 backdrop-blur-2xl">
          <div className="mb-10">
            <h1 className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-xl font-semibold tracking-tight text-transparent">
              TungPMZira
            </h1>

            <p className="mt-1 text-xs text-white/40">
              Project Management
            </p>
          </div>

          <nav className="space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                activeTab === "dashboard"
                  ? "border border-fuchsia-400/20 bg-violet-500/15 font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.08)]"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              Dashboard
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                activeTab === "projects"
                  ? "border border-fuchsia-400/20 bg-violet-500/15 font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.08)]"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              Projects
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                activeTab === "users"
                  ? "border border-fuchsia-400/20 bg-violet-500/15 font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.08)]"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              Users
            </button>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1">
          {/* Topbar */}
          <header className="flex h-20 items-center justify-between border-b border-white/10 bg-[#08060d]/35 px-8 backdrop-blur-xl">
            <div>
              <h2 className="text-lg font-semibold">
                {activeTab === "dashboard"
                  ? "Dashboard"
                  : activeTab === "users"
                    ? "Users"
                    : "Projects"}
              </h2>

              <p className="text-sm text-white/40">
                {activeTab === "dashboard"
                  ? "Your project and task overview."
                  : activeTab === "users"
                    ? "All users and their assigned tasks."
                    : "Welcome back to your workspace."}
              </p>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-4">
                <button className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white">
                  🔔
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/40 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm font-semibold text-white shadow-[0_0_18px_rgba(168,85,247,0.3)]">
                    {currentUser?.name
                      .trim()
                      .split(/\s+/)
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>

                  <div className="hidden sm:block">
                    <p className="text-sm font-medium">
                      {currentUser?.name}
                    </p>

                    <p className="text-xs text-white/40">
                      Project Manager
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-white/50 px-3 py-2 text-sm text-white/80 transition hover:border-white hover:bg-white/10 hover:text-white"
              >
                Logout
              </button>
            </div>
          </header>

          {activeTab === "dashboard" ? (
            <div className="space-y-6 p-8">
              <div>
                <h3 className="text-3xl font-semibold tracking-tight">
                  Welcome in, {currentUser?.name}
                </h3>
              </div>

              {loading ? (
                <div className="rounded-2xl border border-white/30 bg-[#100d17]/75 p-8 text-center text-sm text-white/50 backdrop-blur-xl">
                  Loading dashboard statistics...
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
                  {error}
                </div>
              ) : (
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="space-y-6">
                  <section className="rounded-2xl border border-white/35 bg-[#100d17]/75 p-6 shadow-xl shadow-black/20 backdrop-blur-xl">
                    <div className="mb-6">
                      <h4 className="text-lg font-semibold">
                        Project completion
                      </h4>
                      <p className="mt-1 text-sm text-white/45">
                        Projects are done when all their tasks are in Done.
                      </p>
                    </div>

                    <InteractiveDonutChart
                      ariaLabel="Done and undone project breakdown"
                      label="Projects"
                      total={projectStats.totalProjects}
                      slices={[
                        {
                          label: "Done Projects",
                          value: projectStats.doneProjects,
                          color: "#ed0a5a",
                        },
                        {
                          label: "UnDone Projects",
                          value: projectStats.undoneProjects,
                          color: "#7400dc",
                        },
                      ]}
                    />
                  </section>

                  <section
                    aria-label="Total users"
                    className="w-full rounded-2xl border border-white/35 bg-[#100d17]/80 p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-3 text-sm text-white/55">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-5 w-5 text-cyan-300"
                      >
                        <circle cx="9" cy="8" r="3.25" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.5 19v-1.1A4.9 4.9 0 018.4 13h1.2a4.9 4.9 0 014.9 4.9V19H3.5Z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.5 5.2a3.2 3.2 0 010 6.1M17 13.2a4.7 4.7 0 013.5 4.6V19h-3.1"
                        />
                      </svg>
                      <span>Total User</span>
                    </div>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
                      {totalUsers ?? "—"}
                    </p>
                  </section>
                  </div>

                  <section className="rounded-2xl border border-white/35 bg-[#100d17]/75 p-6 shadow-xl shadow-black/20 backdrop-blur-xl">
                    <div className="mb-6">
                      <h4 className="text-lg font-semibold">Statistics</h4>
                      <p className="mt-1 text-sm text-white/45">
                        Tasks by priority out of {projectStats.totalTasks} total tasks.
                      </p>
                    </div>

                    <InteractiveDonutChart
                      ariaLabel="Task counts by priority"
                      label="Tasks"
                      total={projectStats.totalTasks}
                      slices={[
                        {
                          label: "High",
                          value: projectStats.highPriorityTasks,
                          color: "#f43f5e",
                        },
                        {
                          label: "Medium",
                          value: projectStats.mediumPriorityTasks,
                          color: "#f59e0b",
                        },
                        {
                          label: "Low",
                          value: projectStats.lowPriorityTasks,
                          color: "#06b6d4",
                        },
                      ]}
                    />
                  </section>

                  <section className="rounded-2xl border border-white/35 bg-[#100d17]/75 p-6 shadow-xl shadow-black/20 backdrop-blur-xl xl:col-span-2">
                    <div className="mb-5">
                      <h4 className="text-lg font-semibold">
                        Tasks by assignee
                      </h4>
                      <p className="mt-1 text-sm text-white/45">
                        Users with the most assigned tasks.
                      </p>
                    </div>

                    {userTaskCounts.length === 0 ? (
                      <p className="text-sm text-white/45">
                        No users found.
                      </p>
                    ) : (
                      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        {userTaskCounts.map((user, index) => (
                          <li
                            key={user.id}
                            className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/20 px-4 py-3"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-gradient-to-br from-violet-500/80 to-fuchsia-600/80 text-xs font-semibold text-white">
                              {user.name
                                .trim()
                                .split(/\s+/)
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")
                                .toUpperCase()}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-white">
                                {index + 1}. {user.name}
                              </span>
                              <span className="mt-0.5 block text-xs text-white/45">
                                {user.task_count}{" "}
                                {user.task_count === 1 ? "task" : "tasks"}
                              </span>
                            </span>
                            {index === 0 && (
                              <span
                                aria-label="Hard-working user with the most assigned tasks"
                                title="Hard-working user"
                                className="shrink-0 text-amber-300"
                              >
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-6 w-6"
                                >
                                  <circle cx="17.5" cy="6.5" r="3.5" />
                                  <path d="M17.5 4.8v1.9l1.2.8" />
                                  <rect x="3" y="10" width="12" height="8" rx="1.5" />
                                  <path d="M1.5 20h15M7 18v2m4-2v2" />
                                  <path d="m8.5 13 1.5-1.5 1.5 1.5" />
                                </svg>
                              </span>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                </div>
              )}
            </div>
          ) : activeTab === "users" ? (
            <div className="p-8">
              <div className="mb-8">
                <h3 className="text-2xl font-semibold tracking-tight">Users</h3>
                <p className="mt-1 text-sm text-white/45">
                  User directory and assigned task counts.
                </p>
              </div>

              {loading ? (
                <div className="rounded-2xl border border-white/30 bg-[#100d17]/75 p-8 text-center text-sm text-white/50 backdrop-blur-xl">
                  Loading users...
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
                  {error}
                </div>
              ) : users.length === 0 ? (
                <div className="rounded-2xl border border-white/30 bg-[#100d17]/75 p-8 text-center text-sm text-white/50 backdrop-blur-xl">
                  No users found.
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-white/35 bg-[#100d17]/80 shadow-xl shadow-black/20 backdrop-blur-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="border-b border-white/15 bg-white/[0.04] text-xs uppercase tracking-wide text-white/50">
                        <tr>
                          <th scope="col" className="px-6 py-4">Name</th>
                          <th scope="col" className="px-6 py-4">Email</th>
                          <th scope="col" className="px-6 py-4">Created</th>
                          <th scope="col" className="px-6 py-4 text-right">Assigned tasks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {users.map((user) => (
                          <tr key={user.id} className="transition hover:bg-white/[0.04]">
                            <td className="px-6 py-4 font-medium text-white">
                              <span className="flex items-center gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-300/30 bg-gradient-to-br from-violet-500/80 to-fuchsia-600/80 text-xs font-semibold">
                                  {user.name
                                    .trim()
                                    .split(/\s+/)
                                    .map((part) => part[0])
                                    .slice(0, 2)
                                    .join("")
                                    .toUpperCase()}
                                </span>
                                {user.name}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-white/65">{user.email}</td>
                            <td className="px-6 py-4 text-white/55">
                              {new Date(user.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className="inline-flex min-w-10 justify-center rounded-full border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-1 font-medium text-fuchsia-200">
                                {user.task_count}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
          <div className="p-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">
                  Projects
                </h3>

                <p className="mt-1 text-sm text-white/40">
                  Manage your projects and track progress.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowCreateForm(true);
                }}
                className="rounded-lg bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 transition hover:brightness-110"
              >
                + New Project
              </button>
            </div>

            {/* Loading */}
            {loading && (
              <div className="rounded-2xl border border-white/10 bg-[#100d17]/75 p-8 text-center text-sm text-white/40 backdrop-blur-xl">
                Loading projects...
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && projects.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#100d17]/75 p-8 text-center backdrop-blur-xl">
                <h4 className="font-medium">No projects yet</h4>

                <p className="mt-2 text-sm text-white/40">
                  Create your first project to get started.
                </p>
              </div>
            )}

            {/* Project cards */}
            {!loading && !error && projects.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => {
                  const progressPercentage =
                    project.total_task_count === 0
                      ? 0
                      : Math.round(
                          (project.done_task_count /
                            project.total_task_count) *
                            100
                        );

                  return (
                    <div
                      key={project.id}
                      onClick={() => router.push(`/projects/${project.id}`)}
                      className="cursor-pointer rounded-2xl border border-white/35 bg-[#100d17]/75 p-6 shadow-xl shadow-black/20 backdrop-blur-xl transition hover:border-white/60 hover:bg-[#171020]/85"
                    >
                      <div className="mb-4 flex justify-end gap-4">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditingProject(project);
                          }}
                          className="text-sm text-white/50 transition hover:text-white"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDeleteProject(project.id);
                          }}
                          disabled={deletingProjectId === project.id}
                          className="text-sm text-red-400/60 transition hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingProjectId === project.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                      <div className="mb-6 flex items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-semibold transition hover:text-violet-400">
                            {project.name}
                          </h2>

                          <p className="mt-1 text-sm text-white/40">
                            {project.description ||
                              "No description provided"}
                          </p>
                        </div>

                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/60">
                          Active
                        </span>
                      </div>

                      <div className="mb-3 flex justify-between text-xs text-white/40">
                        <span>Project ID</span>

                        <span>#{project.id}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div
                          role="progressbar"
                          aria-label={`${project.name} completed tasks`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={progressPercentage}
                          className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-300 shadow-[0_0_12px_rgba(217,70,239,0.5)]"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                        <span className="min-w-10 text-right text-xs text-white/50">
                          {progressPercentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </main>
      </div>

      {/* Toast container - top right */}
      <div className="pointer-events-none fixed right-6 top-6 z-[100] flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div key={toast.id} className="relative">
            {/* Confetti burst */}
            {toast.type === "success" && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
                {particles.map((particle) => (
                  <span
                    key={particle.id}
                    className="absolute rounded-sm"
                    style={{
                      width: particle.size,
                      height: particle.size,
                      backgroundColor: particle.color,
                      left: "50%",
                      top: "50%",
                      transform: `translate(-50%, -50%) rotate(${particle.rotation}deg)`,
                      animation: `confetti-burst 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards`,
                      ["--tx" as string]: `${Math.cos(particle.angle) * particle.velocity
                        }px`,
                      ["--ty" as string]: `${Math.sin(particle.angle) * particle.velocity
                        }px`,
                      ["--rot" as string]: `${particle.rotation + 360
                        }deg`,
                    }}
                  />
                ))}
              </div>
            )}

            <div
              className={`pointer-events-auto relative flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-sm ${toast.type === "error"
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                }`}
              style={{
                animation: "toast-in 0.25s ease-out",
              }}
            >
              <span className="mt-0.5 text-base leading-none">
                {toast.type === "error" ? "⚠️" : "🎉"}
              </span>

              <p className="flex-1 leading-snug">{toast.message}</p>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-white/40 transition hover:text-white"
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Confirm Dialog */}
      {confirmDialog.open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div
            className="w-full max-w-sm rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl"
            style={{ animation: "dialog-in 0.2s ease-out" }}
          >
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-lg">
                ⚠️
              </div>

              <div className="flex-1">
                <h3 className="text-base font-semibold">
                  {confirmDialog.title}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-white/50">
                  {confirmDialog.message}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConfirm}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  const action = confirmDialog.onConfirm;
                  closeConfirm();
                  action?.();
                }}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-600"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes toast-in {
          from {
            opacity: 0;
            transform: translateX(24px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes dialog-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes confetti-burst {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) rotate(0deg)
              translate(0, 0);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%)
              rotate(var(--rot))
              translate(var(--tx), var(--ty));
          }
        }
      `}</style>

      {/* Create Project Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">
                Create New Project
              </h3>

              <p className="mt-1 text-sm text-white/40">
                Add a new project to your workspace.
              </p>
            </div>

            <form
              onSubmit={handleCreateProject}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Project name
                </label>

                <input
                  type="text"
                  value={projectName}
                  onChange={(event) =>
                    setProjectName(event.target.value)
                  }
                  placeholder="e.g. Mobile App"
                  className="w-full rounded-lg border border-white/20 bg-[#111111] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-white/60"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Description
                </label>

                <textarea
                  value={projectDescription}
                  onChange={(event) =>
                    setProjectDescription(event.target.value)
                  }
                  placeholder="Describe your project..."
                  rows={4}
                  className="w-full resize-none rounded-lg border border-white/20 bg-[#111111] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-white/60"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                  }}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/35 bg-[#100d17]/95 p-6 shadow-2xl shadow-fuchsia-950/20 backdrop-blur-2xl">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">
                Edit Project
              </h3>

              <p className="mt-1 text-sm text-white/40">
                Update your project information.
              </p>
            </div>

            <form
              onSubmit={handleUpdateProject}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Project name
                </label>

                <input
                  type="text"
                  value={editingProject.name}
                  onChange={(event) =>
                    setEditingProject({
                      ...editingProject,
                      name: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-white/20 bg-[#111111] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-white/60"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Description
                </label>

                <textarea
                  value={editingProject.description || ""}
                  onChange={(event) =>
                    setEditingProject({
                      ...editingProject,
                      description: event.target.value,
                    })
                  }
                  rows={4}
                  className="w-full resize-none rounded-lg border border-white/20 bg-[#111111] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-white/60"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(null);
                  }}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-lg bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}