"use client";


import { deleteProjectById, deleteTaskById, getProjectInfo } from "@/app/actions";
import EmptyState from "@/app/components/EmptyState";
import ProjectComponent from "@/app/components/ProjectComponent";
import TaskComponent from "@/app/components/TaskComponent";
import UserInfo from "@/app/components/UserInfo";
import Wrapper from "@/app/components/Wrapper";
import { Project, Task } from "@/type";
import { useUser } from "@clerk/nextjs";
import {
  CircleCheckBig,
  CopyPlus,
  ListTodo,
  Loader,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

import { toast } from "react-toastify";

const Page = ({ params }: { params: Promise<{ projectId: string }> }) => {
  const { user } = useUser();
  const router = useRouter();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [projectId, setProjectId] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const [assignedFilter, setAssignedFilter] = useState<boolean>(false);
  const taskCounts = useMemo(() => {
    if (!project || !project.tasks || !email) {
      return {
        todo: 0,
        inProgress: 0,
        done: 0,
        assigned: 0,
      };
    }
    return {
      todo: project.tasks.filter((task: Task) => task.status === "To Do").length,
      inProgress: project.tasks.filter((task: Task) => task.status === "In Progress")
        .length,
      done: project.tasks.filter((task: Task) => task.status === "Done").length,
      assigned: project.tasks.filter((task: Task) => task?.user?.email === email)
        .length,
    };
  }, [project, email]);

  const fetchInfos = async (projectId: string) => {
    try {
      const project = await getProjectInfo(projectId, true);
      setProject(project);
    } catch (error) {
      console.error("Erreur lors du chargement du projet:", error);
    }
  };

  useEffect(() => {
    const getId = async () => {
      const resolvedParams = await params;
      setProjectId(resolvedParams.projectId);
      void fetchInfos(resolvedParams.projectId);
    };
    void getId();
  }, [params]);

  const filteredTasks = project?.tasks?.filter((task: Task) => {
    const statusMatch = !statusFilter || task.status === statusFilter;
    const assignedMatch = !assignedFilter || task?.user?.email === email;
    return statusMatch && assignedMatch;
  });
  const isProjectAdmin = Boolean(
    project?.createdBy?.email &&
      email &&
      project.createdBy.email.toLowerCase() === email.toLowerCase(),
  );

  const deleteTask = async (taskId: string) => {
    try {
      if (!email) {
        toast.error("Utilisateur non identifié");
        return;
      }
      await deleteTaskById(taskId, email);
      void fetchInfos(projectId);
      toast.success("Tâche supprimée !");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la suppression de la tâche");
    }
  };

  const deleteProject = async (id: string) => {
    try {
      if (!email) {
        toast.error("Utilisateur non identifié");
        return;
      }
      await deleteProjectById(id, email);
      toast.success("Projet supprimé !");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la suppression du projet");
    }
  };

  return (
    <Wrapper>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="col-span-1">
          <div className="p-5 border border-base-300 rounded-xl mb-6">
            <UserInfo
              role="Créé par"
              email={project?.createdBy?.email || null}
              name={project?.createdBy?.name || null}
            />
          </div>

          <div className="w-full">
            {project && (
              <ProjectComponent
                project={project}
                admin={project.createdBy?.email === email ? 1 : 0}
                style={false}
                onDelete={deleteProject}
              ></ProjectComponent>
            )}
          </div>
        </div>

        <div className="col-span-1 lg:col-span-3 mt-4 lg:mt-0">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-3 mb-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("");
                    setAssignedFilter(false);
                  }}
                  className={`btn btn-sm ${!statusFilter ? "btn-primary" : ""}`}
                >
                  <SlidersHorizontal className="w-4" /> Tous (
                  {project?.tasks?.length || 0})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("To Do");
                  }}
                  className={`btn btn-sm ${statusFilter === "To Do" ? "btn-primary" : ""}`}
                >
                  <ListTodo className="w-4" />À faire ({taskCounts.todo})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("In Progress");
                  }}
                  className={`btn btn-sm ${statusFilter === "In Progress" ? "btn-primary" : ""}`}
                >
                  <Loader className="w-4" />
                  En cours ({taskCounts.inProgress})
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("Done");
                  }}
                  className={`btn btn-sm ${statusFilter === "Done" ? "btn-primary" : ""}`}
                >
                  <CircleCheckBig className="w-4" />
                  Terminées ({taskCounts.done})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAssignedFilter(!assignedFilter);
                  }}
                  className={`btn btn-sm ${assignedFilter ? "btn-primary" : ""}`}
                >
                  <UserCheck className="w-4" />
                  Vos tâches ({taskCounts.assigned})
                </button>
              </div>
            </div>
            <Link
              href={`/new-tasks/${projectId}`}
              className="btn btn-sm mt-2 lg:mt-0 w-full lg:w-auto"
            >
              Nouvelle tâche
              <CopyPlus className="w-4" />
            </Link>
          </div>
          <div className="mt-6 border border-base-300 p-5 shadow-sm rounded-xl">
            {filteredTasks && filteredTasks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table table-sm sm:table-md lg:table-lg min-w-[860px]">
                  <thead>
                    <tr>
                      <th></th>
                      <th>Titre</th>
                      <th className="hidden sm:table-cell">Assigné à</th>
                      <th className="hidden md:table-cell">À livrer le</th>
                      <th className="hidden lg:table-cell">Créée par</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="w-fit">
                    {filteredTasks.map((task: Task, index: number) => (
                      <tr key={task.id} className="border-t last:border-none">
                        <TaskComponent
                          task={task}
                          index={index}
                          onDelete={deleteTask}
                          email={email}
                          isProjectAdmin={isProjectAdmin}
                        />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                imageSrc="/empty-task.png"
                imageAlt="Picture of an empty project"
                message="0 tâche à afficher"
              />
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

export default Page;
