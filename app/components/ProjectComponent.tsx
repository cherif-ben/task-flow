"use client";

import { Project, Task } from "@/type";
import {
  FolderGit2,
  Copy,
  Trash,
  ExternalLink,
  Users,
  CheckCircle2,
  Clock3,
  ListTodo,
} from "lucide-react";
import Link from "next/link";
import React, { FC } from "react";
import { toast } from "react-toastify";

interface ProjectProps {
  project: Project;
  admin: number;
  style: boolean;
  onDelete?: (id: string) => void;
}

type TaskByStatus = {
  toDo: number;
  inProgress: number;
  done: number;
};

const ProjectComponent: FC<ProjectProps> = ({ project, admin, style, onDelete }) => {
  const handleDeleteClick = () => {
    const isConfirmed = window.confirm("Êtes-vous sûr de vouloir supprimer ce projet ?");
    if (isConfirmed && onDelete) {
      onDelete(project.id);
    }
  };

  const totalTasks = project.tasks?.length ?? 0;
  const taskByStatus = project.tasks?.reduce<TaskByStatus>(
    (acc: TaskByStatus, task: Task) => {
      if (task.status === "To Do") acc.toDo++;
      else if (task.status === "In Progress") acc.inProgress++;
      else if (task.status === "Done") acc.done++;
      return acc;
    },
    {
      toDo: 0,
      inProgress: 0,
      done: 0,
    },
  ) ?? { toDo: 0, inProgress: 0, done: 0 };

  const progressPercentage = totalTasks
    ? Math.round((taskByStatus.done / totalTasks) * 100)
    : 0;
  const inProgressPercentage = totalTasks
    ? Math.round((taskByStatus.inProgress / totalTasks) * 100)
    : 0;
  const toDoPercentage = totalTasks
    ? Math.round((taskByStatus.toDo / totalTasks) * 100)
    : 0;
  const collaboratorCount = project.users?.length ?? 0;
  const description = project.description?.trim();

  const handleCpyCode = async () => {
    try {
      if (project.inviteCode) {
        await navigator.clipboard.writeText(project.inviteCode);
        toast.success("Code d'invitation copié avec succès");
      } else {
        toast.error("Erreur lors de la copie du code d'invitation");
      }
    } catch {
      toast.error("Erreur lors de la copie du code d'invitation");
    }
  };

  const actionContainerClass = style
    ? "flex flex-col gap-2"
    : "flex flex-col md:flex-row gap-2";

  const actionButtonClass = style
    ? "w-full justify-center gap-2 whitespace-normal"
    : "w-full md:w-auto justify-center gap-2 whitespace-normal";

  return (
    <div
      className={`${style ? "border border-base-300 p-4 sm:p-5 shadow-sm bg-base-100" : "border border-base-300 p-4 sm:p-5 bg-base-100"} text-base-content rounded-xl w-full text-left space-y-4`}
    >
      <div className="w-full flex items-start gap-3">
        <div className="bg-primary/10 text-xl h-9 sm:h-10 w-9 sm:w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
          <FolderGit2 className="w-5 sm:w-6 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-sm sm:text-base truncate">{project.name}</div>
          {description && (
            <p className={`text-xs sm:text-sm text-base-content/70 mt-1 ${style ? "line-clamp-2" : ""}`}>
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="rounded-lg border border-base-300 px-3 py-2 bg-base-200/30">
          <div className="text-xs text-base-content/70 flex items-center gap-1 mb-1">
            <Users className="w-3.5" />
            Collaborateurs
          </div>
          <div className="font-semibold text-sm sm:text-base">{collaboratorCount}</div>
        </div>
        <div className="rounded-lg border border-base-300 px-3 py-2 bg-base-200/30">
          <div className="text-xs text-base-content/70 flex items-center gap-1 mb-1">
            <ListTodo className="w-3.5" />
            Tâches totales
          </div>
          <div className="font-semibold text-sm sm:text-base">{totalTasks}</div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs sm:text-sm font-medium">Progression des tâches</span>
          <span className="badge badge-sm badge-ghost">{progressPercentage}% terminées</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <div className="flex justify-between text-xs mb-1 text-base-content/70">
              <span>À faire</span>
              <span>{taskByStatus.toDo}</span>
            </div>
            <progress
              className="progress progress-primary w-full h-2"
              value={toDoPercentage}
              max="100"
            ></progress>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 text-base-content/70">
              <span>En cours</span>
              <span>{taskByStatus.inProgress}</span>
            </div>
            <progress
              className="progress progress-secondary w-full h-2"
              value={inProgressPercentage}
              max="100"
            ></progress>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 text-base-content/70">
              <span>Terminé</span>
              <span>{taskByStatus.done}</span>
            </div>
            <progress
              className="progress progress-accent w-full h-2"
              value={progressPercentage}
              max="100"
            ></progress>
          </div>
        </div>
        <div className="text-xs text-base-content/60 text-center mt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5" />
            {progressPercentage}% terminé
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="w-3.5" />
            {inProgressPercentage}% en cours
          </span>
          <span>{toDoPercentage}% à faire</span>
        </div>
      </div>

      {admin === 1 && (
        <div className="flex flex-col md:flex-row md:justify-between md:items-center rounded-lg p-2 border border-base-300 bg-base-200/30 gap-2">
          <div className="min-w-0">
            <p className="text-xs text-base-content/70">Code d&apos;invitation</p>
            <p className="text-primary font-bold break-all">{project.inviteCode || "Indisponible"}</p>
          </div>
          <button
            type="button"
            onClick={handleCpyCode}
            className="btn btn-ghost btn-xs sm:btn-sm w-full md:w-auto"
            aria-label="Copier le code d'invitation"
          >
            <Copy className="w-4" />
            Copier
          </button>
        </div>
      )}

      <div className={actionContainerClass}>
        {style && (
          <Link
            className={`btn btn-primary btn-xs sm:btn-sm ${actionButtonClass}`}
            href={`/project/${project.id}`}
          >
            Voir les tâches
            <div className="badge badge-sm">{totalTasks}</div>
            <ExternalLink className="w-4" />
          </Link>
        )}

        {admin === 1 && (
          <button
            type="button"
            className={`btn btn-xs sm:btn-sm btn-outline btn-error ${actionButtonClass}`}
            onClick={handleDeleteClick}
          >
            <Trash className="w-4" />
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectComponent;
