import { Project } from "@/type";
import { FolderGit2, Trash2, Copy, Trash, ExternalLink } from "lucide-react";
import Link from "next/link";
import React, { FC } from "react";
import { toast } from "react-toastify";

interface ProjectProps {
  project: Project;
  admin: number;
  style: boolean;
  onDelete?: (id: string) => void;
}

const ProjectComponent: FC<ProjectProps> = ({ project, admin, style, onDelete }) => {

  const handleDeleteClick = () => {
     const isConfirmed = window.confirm("Êtes-vous sûr de vouloir supprimer ce projet ?")
      if(isConfirmed && onDelete) {
        onDelete(project.id)
      }
  }
  const totalTasks = project.tasks?.length;
  const taskByStatus = project.tasks?.reduce(
    (acc, task) => {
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
  ) ?? {
    toDo: 0,
    inProgress: 0,
    done: 0,
  };

  const progressPercentage = totalTasks
    ? Math.round((taskByStatus.done / totalTasks) * 100)
    : 0;
  const inProgressPercentage = totalTasks
    ? Math.round((taskByStatus.inProgress / totalTasks) * 100)
    : 0;
  const toDoPercentage = totalTasks
    ? Math.round((taskByStatus.toDo / totalTasks) * 100)
    : 0;

  const handleCpyCode = async () => {
    try {
      if(project.inviteCode) {
        navigator.clipboard.writeText(project.inviteCode);
        toast.success("Code d'invitation copié avec succès");
      } else {
        toast.error("Erreur lors de la copie du code d'invitation");
      }
    } catch (error) {
      toast.error("Erreur lors de la copie du code d'invitation");
    }
  }



  const textSizeClass = style ? "text-sm" : "text-md";

  return (
    <div
      key={project.id}
      className={`${style ? "border border-base-300 p-3 sm:p-5 shadow-sm" : ""} text-base-content rounded-xl w-full text-left`}
    >
      <div className="w-full flex items-center gap-3 mb-3">
        <div className="bg-primary-content text-xl h-9 sm:h-10 w-9 sm:w-10 rounded-full flex items-center justify-center flex-shrink-0">
          <FolderGit2 className="w-5 sm:w-6 text-primary" />
        </div>
        <div className="font-bold text-sm sm:text-base truncate">{project.name}</div>
      </div>

      {style == false && (
        <p className="text-sm text-gray-500 border border-base-300 p-5 mb-6 rounded-xl">
          {project.description}
        </p>
      )}

      

      <div className={`mb-3`}>
        <span>Collaborateurs</span>
        <div className="badge badge-sm badge-ghost ml-1">
          {project.users?.length}
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between gap-2">
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span>À faire</span>
              <span>{toDoPercentage}%</span>
            </div>
            <progress
              className="progress progress-primary w-full h-2"
              value={toDoPercentage}
              max="100"
            ></progress>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span>En cours</span>
              <span>{inProgressPercentage}%</span>
            </div>
            <progress
              className="progress progress-secondary w-full h-2"
              value={inProgressPercentage}
              max="100"
            ></progress>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span>Terminé</span>
              <span>{progressPercentage}%</span>
            </div>
            <progress
              className="progress progress-accent w-full h-2"
              value={progressPercentage}
              max="100"
            ></progress>
          </div>
        </div>
        <div className="text-xs text-gray-500 text-center mt-2">
          {totalTasks || 0} tâches
        </div>
      </div>

      {admin == 1 && (
        <div
          className="flex justify-between items-center rounded-lg p-2 border border-base-300
          mb-3 bg-base-200/30"
        >
          <p className="text-primary font-bold ml-3">{project.inviteCode}</p>
          <button
            onClick={handleCpyCode}
            className="btn btn-ghost btn-sm" >
        
            <Copy className="w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        {style && (
          <Link
            className="btn btn-primary btn-sm w-full sm:w-auto"
            href={`/project/${project.id}`}
          >
            <div className="badge badge-sm">{totalTasks}</div>
            Tâche
            <ExternalLink className="w-4" />
          </Link>
        )}

        {admin == 1 && (
          <button className="btn btn-sm w-full sm:w-auto" onClick={handleDeleteClick}>
            <Trash className="w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectComponent;
