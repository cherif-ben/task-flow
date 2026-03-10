"use client";
import {
  getProjectInfo,
  getTaskDetails,
  markTaskAssignmentAsViewed,
  markTaskCompletionAsViewed,
  updateTaskStatus,
} from "../../actions";
import EmptyState from "../../components/EmptyState";
import UserInfo from "../../components/UserInfo";
import Wrapper from "../../components/Wrapper";
import { Project, Task } from "../../../type";
import { X } from "lucide-react";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import ReactQuill from "react-quill-new";
import { toast } from "react-toastify";
import "react-quill-new/dist/quill.snow.css";
import { useUser } from "@clerk/nextjs";

const Page = ({ params }: { params: Promise<{ projectId: string }> }) => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const normalizedEmail = email?.toLowerCase() || "";

  const [task, setTask] = useState<Task | null>(null);
  const [taskId, setTaskId] = useState<string>("");
  const [project, setProject] = useState<Project | null>(null);
  const [status, setStatus] = useState("");
  const [realStatus, setRealStatus] = useState("");
  const [solution, setSolution] = useState("");

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ font: [] }],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["blockquote", "code-block"],
      ["link", "image"],
      ["clean"],
    ],
  };

  const fetchProject = useCallback(async (projectId: string) => {
    try {
      const project = await getProjectInfo(projectId, false);
      setProject(project);
    } catch {
      toast.error("Erreur lors du chargement du projet");
    }
  }, []);

  const fetchInfos = useCallback(async (taskId: string) => {
    try {
      const task = await getTaskDetails(taskId);
      setTask(task);
      setStatus(task.status);
      setRealStatus(task.status);
      fetchProject(task.projectId);
    } catch {
      toast.error("Erreur lors du chargement des détails de la tâche.");
    }
  }, [fetchProject]);

  useEffect(() => {
    const getId = async () => {
      const resolvedParams = await params;
      setTaskId(resolvedParams.projectId);
      void fetchInfos(resolvedParams.projectId);
    };
    void getId();
  }, [params, fetchInfos]);

  const changeStatus = async (taskId: string, newStatus: string) => {
    try {
      await updateTaskStatus(taskId, newStatus, undefined, normalizedEmail);
      void fetchInfos(taskId);
    } catch {
      toast.error("Erreur lors du changement de statut");
    }
  };

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = event.target.value;
    setStatus(newStatus);
    const modal = document.getElementById("my_modal_3") as HTMLDialogElement;
    if (newStatus === "To Do" || newStatus === "In Progress") {
      void changeStatus(taskId, newStatus);
      toast.success("Statut changé");
      if (modal) {
        modal.close();
      }
    } else {
      if (modal) {
        modal.showModal();
      }
    }
  };

  const closeTask = async (newStatus: string) => {
    const modal = document.getElementById("my_modal_3") as HTMLDialogElement;
    try {
      if (solution.trim() !== "") {
        await updateTaskStatus(taskId, newStatus, solution, normalizedEmail);
        void fetchInfos(taskId);
        if (modal) {
          modal.close();
        }
        toast.success("Tâche clôturée");
      } else {
        toast.error("Il manque une solution");
      }
    } catch {
      toast.error("Erreur lors du changement de statut");
    }
  };

  useEffect(() => {
    const modal = document.getElementById("my_modal_3") as HTMLDialogElement;
    const handleClose = () => {
      if (status === "Done" && status !== realStatus) {
        setStatus(realStatus);
      }
    };
    if (modal) {
      modal.addEventListener("close", handleClose);
    }
    return () => {
      if (modal) {
        modal.removeEventListener("close", handleClose);
      }
    };
  }, [status, realStatus]);

  useEffect(() => {
    if (!task || !email) return;
    void markTaskAssignmentAsViewed(task.id, email);
    void markTaskCompletionAsViewed(task.id, email);
  }, [task, email]);

  return (
    <Wrapper>
      {task ? (
        <div>
          <div className="flex flex-col md:justify-between md:flex-row">
            <div className="breadcrumbs text-sm">
              <ul>
                <li>
                  <Link href={`/project/${task?.projectId}`}>Retour</Link>
                </li>
                <li>{project?.name}</li>
              </ul>
            </div>
            <div className="p-5 border border-base-300 rounded-xl w-full md:w-fit my-4">
              <UserInfo
                role="Assigné à"
                email={task.user?.email || null}
                name={task.user?.name || null}
              />
            </div>
          </div>

          <h1 className="font-semibold italic text-2xl mb-4">{task.name}</h1>

          <div className="flex justify-between items-center mb-4">
            <span>
              À livrer le
              <div className="badge badge-ghost ml-2">
                {" "}
                {task?.dueDate?.toLocaleDateString()}
              </div>
            </span>
            <div>
              <select
                value={status}
                onChange={handleStatusChange}
                className="select select-sm select-bordered select-primary focus:outline-none ml-3"
                disabled={
                  status === "Done" ||
                  (task.user?.email?.toLowerCase() !== normalizedEmail &&
                    task.createdBy?.email?.toLowerCase() !== normalizedEmail)
                }
              >
                <option value="To Do">À faire</option>
                <option value="In Progress">En cours</option>
                <option value="Done">Terminée</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex md:justify-between md:items-center flex-col md:flex-row">
              <div className="p-5 border border-base-300 rounded-xl w-full md:w-fit md:mb-4 ">
                <UserInfo
                  role="Créé par"
                  email={task.createdBy?.email || null}
                  name={task.createdBy?.name || null}
                />
              </div>
              <div className="badge badge-primary my-4 md:mt-0">
                {task.dueDate &&
                  `
                    ${Math.max(0, Math.ceil((new Date(task.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} jours restants
               `}
              </div>
            </div>
          </div>

          <div className="ql-snow w-full">
            <div
              className="ql-editor p-5 border-base-300 border rounded-xl"
              dangerouslySetInnerHTML={{ __html: task.description }}
            />
          </div>

          {task?.solutionDescription && (
            <div>
              <div className="badge badge-primary my-4">Solution</div>

              <div className="ql-snow w-full">
                <div
                  className="ql-editor p-5 border-base-300 border rounded-xl"
                  dangerouslySetInnerHTML={{ __html: task.solutionDescription }}
                />
              </div>
            </div>
          )}

          <dialog id="my_modal_3" className="modal">
            <div className="modal-box">
              <form method="dialog">
                {/* if there is a button in form, it will close the modal */}
                <button type="submit" className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                  <X size={16} />
                </button>
              </form>
              <h3 className="font-bold text-lg">Quelle est la solution ?</h3>
              <p className="py-4">Décrivez ce que vous avez fait exactement</p>

              <ReactQuill
                placeholder="Décrivez la solution"
                value={solution}
                modules={modules}
                onChange={setSolution}
              />
              <button type="button" onClick={() => closeTask(status)} className="btn mt-4">
                {" "}
                Terminé(e)
              </button>
            </div>
          </dialog>
        </div>
      ) : (
        <EmptyState
          imageSrc="/empty-task.png"
          imageAlt="Picture of an empty project"
          message="Cette tâche n'existe pas"
        />
      )}
    </Wrapper>
  );
};

export default Page;
