"use client";

import { createTask, getProjectInfo, getProjectUsers } from "@/app/actions";
import AssignTask from "@/app/components/AssignTask";
import Wrapper from "@/app/components/Wrapper";
import { User } from "@/app/generated/prisma/client";
import { Project } from "@/type";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const page = ({ params }: { params: Promise<{ projectId: string }> }) => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const [projectId, setProjectId] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [usersProject, setUsersProject] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const rooter = useRouter();

  const fetchInfos = async (projectId: string) => {
    try {
      const project = await getProjectInfo(projectId, true);
      setProject(project);

      const associatedUsers = await getProjectUsers(projectId);
      setUsersProject(associatedUsers);
    } catch (error) {
      console.error("Erreur lors du chargement du projet:", error);
    }
  };

  useEffect(() => {
    const getId = async () => {
      const resolvedParams = await params;
      setProjectId(resolvedParams.projectId);
      fetchInfos(resolvedParams.projectId);
    };
    getId();
  }, [params]);

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
  };

  const handleSubmit = async () => {
    if (!name || !projectId || !selectedUser || !description || !dueDate) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }
    try {
      await createTask(
        name,
        description,
        dueDate,
        projectId,
        email,
        selectedUser.email,
      );
      rooter.push(`/project/${projectId}`);
    } catch (error) {
      toast.error(
        "Une erreur est survenue lors de la création de la tâche." + error,
      );
    }
  };

  return (
    <Wrapper>
      <div>
        <div className="mb-6">
          <div className="breadcrumbs text-xs sm:text-sm">
            <ul>
              <li>
                <Link href={`/project/${projectId}`}>Retour</Link>
              </li>
              <li>
                <div className="badge badge-primary badge-sm sm:badge-md">{project?.name}</div>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div className="col-span-1">
            <AssignTask
              users={usersProject}
              projectId={projectId}
              onAssignTask={handleUserSelect}
            />
            <div className="flex flex-col gap-3 mt-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">À livrer</label>
                <span className="badge badge-sm">À livrer</span>
              </div>
              <input
                placeholder="Date d'échéance"
                className="input input-bordered input-sm w-full"
                type="date"
                onChange={(e) => setDueDate(new Date(e.target.value))}
              />
            </div>
          </div>
          <div className="col-span-1 md:col-span-2">
            <div className="flex flex-col justify-between w-full gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">Nom de la tâche</label>
                <input
                  placeholder="Nom de la tâche"
                  className="w-full input input-bordered input-sm border border-base-300 font-medium"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">Description</label>
                <textarea
                  placeholder="Décrivez la tâche"
                  className="w-full textarea textarea-bordered textarea-sm min-h-24 sm:min-h-32"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-2 mt-4">
              <button
                onClick={() => rooter.push(`/project/${projectId}`)}
                className="btn btn-ghost btn-sm sm:btn-md w-full sm:w-auto"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="btn btn-primary btn-sm sm:btn-md w-full sm:w-auto"
              >
                Créer la tâche
              </button>
            </div>
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

export default page;
