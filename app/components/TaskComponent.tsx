"use client";

import { Task } from "@/type";
import React, { FC } from "react";
import UserInfo from "./UserInfo";
import Link from "next/link";
import { ArrowRight, Trash } from "lucide-react";

interface TaskProps {
  task: Task;
  index: number;
  email?: string;
  isProjectAdmin?: boolean;
  onDelete?: (id: string) => void;
}

const TaskComponent: FC<TaskProps> = ({ task, index, email, isProjectAdmin = false, onDelete }) => {
  const canDelete = isProjectAdmin || email === task.createdBy?.email;

  const handleDeleteClick = () => {
    const isConfirmed = window.confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?");
    if (isConfirmed && onDelete) {
      onDelete(task.id);
    }
  };

  return (
    <>
      <td className="text-xs sm:text-sm">{index + 1}</td>
      <td>
        <div className="flex flex-col gap-1">
          <div
            className={`badge badge-xs sm:badge-sm text-xs font-semibold
                       ${task.status === "To Do" ? "bg-red-200" : ""}      
                       ${task.status === "In Progress" ? "bg-yellow-200" : ""}                     
                        ${task.status === "Done" ? "bg-green-200" : ""}   
                    `}
          >
            {task.status === "To Do" && "À faire"}
            {task.status === "In Progress" && "En cours"}
            {task.status === "Done" && "Terminée"}
          </div>
          <span className="text-xs sm:text-sm font-bold line-clamp-2">
            {task.name.length > 50
              ? `${task.name.slice(0, 50)}...`
              : task.name}
          </span>
          <div className="lg:hidden mt-1">
            <UserInfo
              role="Créée par"
              email={task.createdBy?.email || null}
              name={task.createdBy?.name || null}
            />
          </div>
        </div>
      </td>

      <td className="hidden sm:table-cell">
        <UserInfo
          role=""
          email={task.user?.email || null}
          name={task.user?.name || null}
        />
      </td>

      <td className="hidden md:table-cell">
        <div className="text-xs text-gray-500">
          {task.dueDate && new Date(task.dueDate).toLocaleDateString()}
        </div>
      </td>
      <td className="hidden lg:table-cell">
        <UserInfo
          role=""
          email={task.createdBy?.email || null}
          name={task.createdBy?.name || null}
        />
      </td>

      <td>
        <div className="flex h-fit gap-1 flex-col md:flex-row">
          <Link
            className="btn btn-xs sm:btn-sm btn-primary w-full md:w-auto justify-center gap-1 whitespace-normal"
            href={`/task-detail/${task.id}`}
          >
            Détails
            <ArrowRight className="w-3 sm:w-4" />
          </Link>
          {canDelete && (
            <button
              type="button"
              onClick={handleDeleteClick}
              className="btn btn-xs sm:btn-sm btn-error btn-outline w-full md:w-auto justify-center gap-1 whitespace-normal"
            >
              <Trash className="w-3 sm:w-4" />
              Supprimer
            </button>
          )}
        </div>
      </td>
    </>
  );
};

export default TaskComponent;
