"use client";

import Wrapper from "@/app/components/Wrapper";
import EmptyState from "@/app/components/EmptyState";
import { getTasksAssignedToUser } from "@/app/actions";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Task } from "@/type";
import { toast } from "react-toastify";

export default function MyTasksPage() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const [tasks, setTasks] = useState<Task[]>([]);

  const fetchTasks = useCallback(async () => {
    try {
      const userTasks = await getTasksAssignedToUser(email);
      setTasks(userTasks);
    } catch {
      toast.error("Impossible de charger vos tâches");
    }
  }, [email]);

  useEffect(() => {
    if (email) {
      const timer = setTimeout(() => {
        void fetchTasks();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [email, fetchTasks]);

  const getStatusBadgeClass = (status: string) => {
    if (status === "Done") return "badge-success";
    if (status === "In Progress") return "badge-warning";
    return "badge-error";
  };

  const getStatusLabel = (status: string) => {
    if (status === "Done") return "Terminée";
    if (status === "In Progress") return "En cours";
    return "À faire";
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-base-300/70 bg-base-100/75 backdrop-blur p-5 sm:p-7 shadow-md">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl"></div>
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-success/10 blur-2xl"></div>
          <div className="relative">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Mes Tâches</h1>
            <p className="text-base-content/60 text-sm sm:text-base mt-1">
              Suivez vos tâches assignées et accédez rapidement aux détails.
            </p>
          </div>
        </section>

        {tasks.length > 0 ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {tasks.map((task) => (
                <div key={task.id} className="border border-base-300/70 bg-base-100/85 rounded-2xl p-4 space-y-3 shadow-sm">
                  <p className="font-semibold text-sm line-clamp-2">{task.name}</p>
                  <p className="text-xs text-base-content/60">Projet: {task.project?.name || "-"}</p>
                  <div className="flex items-center justify-between">
                    <span className={`badge badge-sm ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
                    <span className="text-xs text-base-content/60">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}
                    </span>
                  </div>
                  <Link className="btn btn-xs btn-primary w-full" href={`/task-detail/${task.id}`}>
                    Voir les détails
                  </Link>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-auto border border-base-300/70 bg-base-100/85 rounded-2xl p-3 sm:p-5 shadow-sm">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tâche</th>
                    <th>Projet</th>
                    <th>Statut</th>
                    <th>Échéance</th>
                    <th>Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="font-medium">{task.name}</td>
                      <td>{task.project?.name || "-"}</td>
                      <td>
                        <span className={`badge badge-sm ${getStatusBadgeClass(task.status)}`}>{getStatusLabel(task.status)}</span>
                      </td>
                      <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}</td>
                      <td>
                        <Link className="btn btn-xs btn-primary" href={`/task-detail/${task.id}`}>
                          Voir
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-base-300/70 bg-base-100/80 p-4 sm:p-6">
            <EmptyState
              imageSrc="/empty-project.png"
              imageAlt="Aucune tâche"
              message="Aucune tâche assignée pour le moment."
            />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
