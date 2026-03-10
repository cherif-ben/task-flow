"use client"

import Wrapper from "../components/Wrapper";
import { useEffect, useState } from "react";
import { FolderGit2, CheckCircle2, Clock, ListTodo, UserCheck, Users, X } from "lucide-react";
import { createProject, deleteProjectById, getProjectsAssociatedWithUser, getProjectsCreatedByUser, getTasksAssignedToUser } from "../actions";
import { useUser } from "@clerk/nextjs";
import { toast } from "react-toastify";
import { Project, Task } from "@/type";
import ProjectComponent from "../components/ProjectComponent";
import EmptyState from "../components/EmptyState";
import Link from "next/link";

export default function Dashboard() {

  const { user } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress as string
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [associatedProjects, setAssociatedProjects] = useState<Project[]>([])
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    toDoTasks: 0,
    totalCollaborators: 0
  })
  const [collaboratorStats, setCollaboratorStats] = useState({
    associatedProjects: 0,
    assignedTasks: 0,
    assignedDone: 0,
    assignedInProgress: 0,
    assignedToDo: 0,
  })

  const fetchProjects = async (email: string) => {
    try {
      const [myproject, associated, assignedTasks] = await Promise.all([
        getProjectsCreatedByUser(email),
        getProjectsAssociatedWithUser(email),
        getTasksAssignedToUser(email),
      ])
      setProjects(myproject)
      setAssociatedProjects(associated)
      
      let totalTasks = 0
      let completedTasks = 0
      let inProgressTasks = 0
      let toDoTasks = 0
      const collaboratorsSet = new Set<string>()
      
      myproject.forEach((project) => {
        if (project.tasks) {
          totalTasks += project.tasks.length
          completedTasks += project.tasks.filter(t => t.status === "Done").length
          inProgressTasks += project.tasks.filter(t => t.status === "In Progress").length
          toDoTasks += project.tasks.filter(t => t.status === "To Do").length
        }
        if (project.users) {
          project.users.forEach(user => {
            if (user.email) collaboratorsSet.add(user.email)
          })
        }
      })

      setStats({
        totalProjects: myproject.length,
        totalTasks,
        completedTasks,
        inProgressTasks,
        toDoTasks,
        totalCollaborators: collaboratorsSet.size
      })

      setCollaboratorStats({
        associatedProjects: associated.length,
        assignedTasks: assignedTasks.length,
        assignedDone: assignedTasks.filter((task: Task) => task.status === "Done").length,
        assignedInProgress: assignedTasks.filter((task: Task) => task.status === "In Progress").length,
        assignedToDo: assignedTasks.filter((task: Task) => task.status === "To Do").length,
      })
    } catch (error) {
      console.error('Erreur lors du chargement des projets:', error);
    }
  }

  useEffect(() => {
    if (email) {
      const timer = setTimeout(() => {
        void fetchProjects(email)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [email])

  const deleteProject = async (projectId: string) => {
    try {
      if (!email) {
        toast.error("Utilisateur non identifié")
        return
      }
      await deleteProjectById(projectId, email)
      void fetchProjects(email)
      toast.success('Projet supprimé !')
    } catch (error) {
      console.error("Erreur lors de la suppression du projet:", error)
      toast.error(error instanceof Error ? error.message : "Erreur lors de la suppression du projet")
    }
  }

  const handleSubmit = async () => {
    try {
      if (!email) {
        toast.error("Utilisateur non identifié");
        return;
      }
      if (!name.trim()) {
        toast.error("Le nom du projet est obligatoire");
        return;
      }
      const modal = document.getElementById('my_modal_3') as HTMLDialogElement
      await createProject(name, description, email)
      if (modal) {
        modal.close()
      }
      setName("")
      setDescription("")
      fetchProjects(email)
      toast.success("Projet créé!")
    } catch (error) {
      console.error("Erreur lors de la création du projet:", error);
      toast.error("Impossible de créer le projet");
    }
  }

  return (
    <Wrapper>
      <div className="space-y-10">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-base-300/70 bg-base-100/70 backdrop-blur p-3 shadow-sm">
          {projects.length > 0 && (
            <span className="badge badge-primary badge-outline">Rôle Admin</span>
          )}
          {associatedProjects.length > 0 && (
            <span className="badge badge-secondary badge-outline">Rôle Collaborateur</span>
          )}
          {projects.length === 0 && associatedProjects.length === 0 && (
            <span className="badge badge-ghost">Aucun rôle actif</span>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-base-300/70 bg-base-100/75 backdrop-blur p-5 sm:p-7 shadow-md">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl"></div>
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-info/10 blur-2xl"></div>
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Tableau de Bord</h1>
            <p className="text-base-content/60 text-sm sm:text-base mt-1">Aperçu complet de vos projets et tâches</p>
          </div>
          <button 
            type="button"
            className="btn btn-primary btn-sm sm:btn-md w-full sm:w-auto" 
            onClick={() => (document.getElementById('my_modal_3') as HTMLDialogElement).showModal()}
          >
            <FolderGit2 size={18} />
            Nouveau Projet
          </button>
        </div>
        </div>

        <section id="vue-admin" className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-1">Vue Admin</h2>
            <p className="text-sm text-base-content/60">Indicateurs sur les projets que vous avez créés.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="#mes-projets" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-primary text-4xl mb-2 p-3 rounded-xl bg-primary/10">
                  <FolderGit2 size={32} />
                </div>
                <h2 className="card-title text-2xl">{stats.totalProjects}</h2>
                <p className="text-sm text-base-content/60">Projets créés</p>
              </div>
            </Link>

            <Link href="#progress-admin" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-info text-4xl mb-2 p-3 rounded-xl bg-info/10">
                  <ListTodo size={32} />
                </div>
                <h2 className="card-title text-2xl">{stats.totalTasks}</h2>
                <p className="text-sm text-base-content/60">Tâches d&apos;équipe</p>
              </div>
            </Link>

            <Link href="/collaborators" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-warning text-4xl mb-2 p-3 rounded-xl bg-warning/10">
                  <Users size={32} />
                </div>
                <h2 className="card-title text-2xl">{stats.totalCollaborators}</h2>
                <p className="text-sm text-base-content/60">Collaborateurs</p>
              </div>
            </Link>

            <Link href="/completed-tasks" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-success text-4xl mb-2 p-3 rounded-xl bg-success/10">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="card-title text-2xl">{stats.completedTasks}</h2>
                <p className="text-sm text-base-content/60">Tâches terminées</p>
              </div>
            </Link>
          </div>
        </section>

        <section id="vue-collaborateur" className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-1">Vue Collaborateur</h2>
            <p className="text-sm text-base-content/60">Indicateurs sur vos tâches personnelles.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/general-projects" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-primary text-4xl mb-2 p-3 rounded-xl bg-primary/10">
                  <FolderGit2 size={32} />
                </div>
                <h2 className="card-title text-2xl">{collaboratorStats.associatedProjects}</h2>
                <p className="text-sm text-base-content/60">Projets rejoints</p>
              </div>
            </Link>

            <Link href="/my-tasks" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-info text-4xl mb-2 p-3 rounded-xl bg-info/10">
                  <UserCheck size={32} />
                </div>
                <h2 className="card-title text-2xl">{collaboratorStats.assignedTasks}</h2>
                <p className="text-sm text-base-content/60">Tâches assignées</p>
              </div>
            </Link>

            <Link href="#progress-collab" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-warning text-4xl mb-2 p-3 rounded-xl bg-warning/10">
                  <Clock size={32} />
                </div>
                <h2 className="card-title text-2xl">{collaboratorStats.assignedInProgress}</h2>
                <p className="text-sm text-base-content/60">En cours</p>
              </div>
            </Link>

            <Link href="#progress-collab" className="card bg-gradient-to-br from-base-100 to-base-200/70 shadow-sm border border-base-300 hover:shadow-lg hover:-translate-y-0.5 transition">
              <div className="card-body items-center text-center">
                <div className="text-success text-4xl mb-2 p-3 rounded-xl bg-success/10">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="card-title text-2xl">{collaboratorStats.assignedDone}</h2>
                <p className="text-sm text-base-content/60">Terminées</p>
              </div>
            </Link>
          </div>
        </section>

        {stats.totalTasks > 0 && (
          <div id="progress-admin" className="card bg-base-100/80 shadow-md border border-base-300">
            <div className="card-body">
              <h2 className="card-title text-lg mb-6">Progression globale des tâches (Vue Admin)</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-success" />
                      <span className="font-semibold">Tâches complétées</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{stats.completedTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-success w-full h-3" 
                    value={stats.completedTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-base-content/50 mt-1">{Math.round((stats.completedTasks / stats.totalTasks) * 100)}% complétées</p>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-warning" />
                      <span className="font-semibold">Tâches en cours</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{stats.inProgressTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-warning w-full h-3" 
                    value={stats.inProgressTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-base-content/50 mt-1">{Math.round((stats.inProgressTasks / stats.totalTasks) * 100)}% en cours</p>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <ListTodo size={16} className="text-error" />
                      <span className="font-semibold">À faire</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{stats.toDoTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-error w-full h-3" 
                    value={stats.toDoTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-base-content/50 mt-1">{Math.round((stats.toDoTasks / stats.totalTasks) * 100)}% à faire</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {collaboratorStats.assignedTasks > 0 && (
          <div id="progress-collab" className="card bg-base-100/80 shadow-md border border-base-300">
            <div className="card-body">
              <h2 className="card-title text-lg mb-6">Progression de vos tâches assignées</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-success" />
                      <span className="font-semibold">Terminées</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{collaboratorStats.assignedDone}/{collaboratorStats.assignedTasks}</span>
                  </div>
                  <progress
                    className="progress progress-success w-full h-3"
                    value={collaboratorStats.assignedDone}
                    max={collaboratorStats.assignedTasks}
                  ></progress>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-warning" />
                      <span className="font-semibold">En cours</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{collaboratorStats.assignedInProgress}/{collaboratorStats.assignedTasks}</span>
                  </div>
                  <progress
                    className="progress progress-warning w-full h-3"
                    value={collaboratorStats.assignedInProgress}
                    max={collaboratorStats.assignedTasks}
                  ></progress>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <ListTodo size={16} className="text-error" />
                      <span className="font-semibold">À faire</span>
                    </div>
                    <span className="text-base-content/60 font-bold">{collaboratorStats.assignedToDo}/{collaboratorStats.assignedTasks}</span>
                  </div>
                  <progress
                    className="progress progress-error w-full h-3"
                    value={collaboratorStats.assignedToDo}
                    max={collaboratorStats.assignedTasks}
                  ></progress>
                </div>
              </div>
            </div>
          </div>
        )}

        <dialog id="my_modal_3" className="modal modal-bottom sm:modal-middle">
          <div className="modal-box w-full sm:w-auto">
            <form method="dialog">
              <button type="submit" className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                <X size={16} />
              </button>
            </form>
            <h3 className="font-bold text-lg sm:text-xl">Nouveau Projet</h3>
            <p className="py-2 sm:py-4 text-sm sm:text-base">Décrivez votre projet simplement</p>
            <div className="space-y-3">
              <input
                placeholder="Nom du projet"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-base-300 input input-sm sm:input-md input-bordered w-full placeholder:text-xs sm:placeholder:text-sm"
                required
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="textarea textarea-bordered textarea-sm sm:textarea-md border border-base-300 w-full min-h-24 sm:min-h-32 placeholder:text-xs sm:placeholder:text-sm"
                required
              ></textarea>
              <button type="button" className="btn btn-primary btn-sm sm:btn-md w-full" onClick={handleSubmit}>
                Créer le projet
              </button>
            </div>
          </div>
        </dialog>

        <div id="mes-projets">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-black tracking-tight">Mes Projets</h2>
            <span className="badge badge-lg badge-primary badge-outline">{stats.totalProjects}</span>
          </div>
          {projects.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectComponent project={project} admin={1} style={true} onDelete={deleteProject}></ProjectComponent>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              imageSrc='/empty-project.png'
              imageAlt="Picture of an empty project"
              message="Aucun projet créé"
            />
          )}
        </div>
      </div>
    </Wrapper>
  );
}
