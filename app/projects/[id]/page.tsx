"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

import { Project, Task } from "../../../type";
import { toast } from "react-toastify";
import Wrapper from "../../components/Wrapper";
import { Plus, Trash2 } from "lucide-react";
import { deleteTaskById, updateTaskStatus, createTask, getProjectInfo } from "../../actions";

export default function ProjectDetailsPage() {
  const params = useParams();
  const projectId = params?.id as string;
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const normalizedEmail = email?.toLowerCase() || "";

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignToEmail, setAssignToEmail] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProject = useCallback(async () => {
    try {
      if (!projectId || !email) return;
      const data = (await getProjectInfo(projectId, true)) as Project;
      setProject(data);
      setTasks(data?.tasks || []);
    } catch (error) {
      console.error("Erreur lors du chargement du projet:", error);
      toast.error("Erreur lors du chargement du projet");
    } finally {
      setLoading(false);
    }
  }, [projectId, email]);

  useEffect(() => {
    if (projectId && email) {
      void fetchProject();
    }
  }, [projectId, email, fetchProject]);

  const handleAddTask = async () => {
    if (!taskName.trim()) {
      toast.error("Veuillez saisir un nom de tâche");
      return;
    }

    if (!projectId || !email) {
      toast.error("Projet ou utilisateur non identifié");
      return;
    }

    try {
      const dueDateObj = dueDate ? new Date(dueDate) : null;
      await createTask(
        taskName,
        taskDescription,
        dueDateObj,
        projectId,
        email,
        assignToEmail || undefined,
      );

      toast.success("Tâche créée avec succès !");
      setTaskName("");
      setTaskDescription("");
      setDueDate("");
      setAssignToEmail("");
      await fetchProject();
    } catch (error) {
      console.error("Erreur complète:", error);
      toast.error(
        `Erreur lors de la création: ${error instanceof Error ? error.message : "Erreur inconnue"}`,
      );
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!email) {
      toast.error("Utilisateur non identifié");
      return;
    }
    if (confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?")) {
      try {
        await deleteTaskById(taskId, email);
        toast.success("Tâche supprimée !");
        void fetchProject();
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
        toast.error("Erreur lors de la suppression");
      }
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await updateTaskStatus(taskId, newStatus, undefined, normalizedEmail);
      toast.success("Statut mis à jour !");
      void fetchProject();
    } catch (error) {
      console.error("Erreur lors de la mise à jour du statut:", error);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  if (loading) {
    return (
      <Wrapper>
        <div className="flex justify-center items-center h-screen">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </Wrapper>
    );
  }

  if (!project) {
    return (
      <Wrapper>
        <div className="text-center text-error">
          <h1>Projet non trouvé</h1>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{project.name}</h1>
          <p className="text-lg text-gray-600">{project.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="card bg-base-100 shadow-xl p-6">
              <h2 className="text-2xl font-bold mb-4">Nouvelle Tâche</h2>
              <div className="space-y-4">
                <div>
                  <label className="label">
                    <span className="label-text">Nom de la tâche</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Entrez le nom"
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    className="input input-bordered w-full placeholder-text-sm"
                  />
                </div>

                <div>
                  <label className="label">
                    <span className="label-text">Description</span>
                  </label>
                  <textarea
                    placeholder="Décrivez la tâche"
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    className="textarea textarea-bordered w-full textarea-md placeholder-text-sm"
                  ></textarea>
                </div>

                <div>
                  <label className="label">
                    <span className="label-text">Date limite</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="input input-bordered w-full"
                  />
                </div>

                <div>
                  <label className="label">
                    <span className="label-text">Assigner à (email)</span>
                  </label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={assignToEmail}
                    onChange={(e) => setAssignToEmail(e.target.value)}
                    className="input input-bordered w-full placeholder-text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddTask}
                  className="btn btn-primary w-full"
                >
                  <Plus size={20} />
                  Ajouter une tâche
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-4">Tâches ({tasks.length})</h2>

            {tasks.length === 0 ? (
              <div className="alert alert-info">
                <span>Aucune tâche pour le moment. Créez-en une !</span>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="card bg-base-100 shadow-md p-4 border border-base-300"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{task.name}</h3>
                        <p className="text-sm text-gray-600">
                          {task.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        className="btn btn-sm btn-ghost text-error"
                        disabled={task.createdBy?.email !== email}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="flex justify-between items-center">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value)
                        }
                        className="select select-bordered select-sm"
                        disabled={
                          task.user?.email?.toLowerCase() !== normalizedEmail &&
                          task.createdBy?.email?.toLowerCase() !== normalizedEmail
                        }
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Done</option>
                      </select>
                      {task.dueDate && (
                        <span className="text-xs text-gray-500">
                          {new Date(task.dueDate).toLocaleDateString("fr-FR")}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
