"use client";

import { getProjectsCreatedByUser } from "@/app/actions";
import EmptyState from "@/app/components/EmptyState";
import Wrapper from "@/app/components/Wrapper";
import { Project } from "@/type";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

type CompletedTask = {
  id: string;
  name: string;
  dueDate: Date | null;
  projectName: string;
  assigneeName: string | null;
  assigneeEmail: string | null;
};

export default function CompletedTasksPage() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const [tasks, setTasks] = useState<CompletedTask[]>([]);

  const fetchCompletedTasks = useCallback(async () => {
    try {
      if (!email) return;
      const myProjects = (await getProjectsCreatedByUser(email)) as Project[];
      const doneTasks = myProjects.flatMap((project) =>
        (project.tasks || [])
          .filter((task) => task.status === "Done")
          .map((task) => ({
            id: task.id,
            name: task.name,
            dueDate: task.dueDate,
            projectName: project.name,
            assigneeName: task.user?.name || null,
            assigneeEmail: task.user?.email || null,
          })),
      );
      setTasks(doneTasks);
    } catch (error) {
      console.error("Erreur lors du chargement des tâches terminées:", error);
      toast.error("Impossible de charger les tâches terminées");
    }
  }, [email]);

  useEffect(() => {
    if (!email) return;
    const timer = setTimeout(() => {
      void fetchCompletedTasks();
    }, 0);
    return () => clearTimeout(timer);
  }, [email, fetchCompletedTasks]);

  return (
    <Wrapper>
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-base-300/70 bg-base-100/75 backdrop-blur p-5 sm:p-7 shadow-md">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-success/10 blur-2xl"></div>
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl"></div>
          <div className="relative">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Tâches Terminées</h1>
            <p className="text-base-content/60 text-sm sm:text-base mt-1">
              Retrouvez ici toutes les tâches finalisées dans vos projets.
            </p>
          </div>
        </section>

        {tasks.length > 0 ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {tasks.map((task) => (
                <div key={task.id} className="border border-base-300/70 bg-base-100/85 rounded-2xl p-4 space-y-3 shadow-sm">
                  <p className="font-semibold text-sm line-clamp-2">{task.name}</p>
                  <p className="text-xs text-base-content/60">Projet: {task.projectName}</p>
                  <p className="text-xs text-base-content/60">
                    Assignée à: {task.assigneeName || task.assigneeEmail || "-"}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="badge badge-sm badge-success">Terminée</span>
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
                    <th>Assignée à</th>
                    <th>Échéance</th>
                    <th>Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="font-medium">{task.name}</td>
                      <td>{task.projectName}</td>
                      <td>{task.assigneeName || task.assigneeEmail || "-"}</td>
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
              imageSrc="/empty-task.png"
              imageAlt="Aucune tâche terminée"
              message="Aucune tâche terminée pour le moment."
            />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
