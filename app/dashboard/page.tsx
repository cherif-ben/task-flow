"use client"

import Image from "next/image";
import Wrapper from "../components/Wrapper";
import { useEffect, useState } from "react";
import { FolderGit2, CheckCircle2, Clock, ListTodo, Users, TrendingUp, X } from "lucide-react";
import { createProject, deleteProjectById, getProjectsCreatedByUser } from "../actions";
import { useUser } from "@clerk/nextjs";
import { toast } from "react-toastify";
import { Project } from "@/type";
import ProjectComponent from "../components/ProjectComponent";
import EmptyState from "../components/EmptyState";

export default function Dashboard() {

  const { user } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress as string
  const [name, setName] = useState("")
  const [descrition, setDescription] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    toDoTasks: 0,
    totalCollaborators: 0
  })

  const fetchProjects = async (email: string) => {
    try {
      const myproject = await getProjectsCreatedByUser(email)
      setProjects(myproject)
      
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
    } catch (error) {
      console.error('Erreur lors du chargement des projets:', error);
    }
  }

  useEffect(() => {
    if (email) {
      fetchProjects(email)
    }
  }, [email])

  const deleteProject = async (projectId: string) => {
    try {
      await deleteProjectById(projectId)
      fetchProjects(email)
      toast.success('Projet supprimé !')
    } catch (error) {
      throw new Error('Error deleting project: ' + error);
    }
  }

  const handleSubmit = async () => {
    try {
      const modal = document.getElementById('my_modal_3') as HTMLDialogElement
      const project = await createProject(name, descrition, email)
      if (modal) {
        modal.close()
      }
      setName(""),
        setDescription("")
      fetchProjects(email)
      toast.success("Projet créé!")
    } catch (error) {
      console.error('Error creating project:', error);
    }
  }

  return (
    <Wrapper>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Tableau de Bord</h1>
            <p className="text-gray-500 text-sm sm:text-base mt-1">Aperçu complet de vos projets et tâches</p>
          </div>
          <button 
            className="btn btn-primary btn-sm sm:btn-md w-full sm:w-auto" 
            onClick={() => (document.getElementById('my_modal_3') as HTMLDialogElement).showModal()}
          >
            <FolderGit2 size={18} />
            Nouveau Projet
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card bg-base-100 shadow-sm border border-base-300 hover:shadow-md transition">
            <div className="card-body items-center text-center">
              <div className="text-primary text-4xl mb-2">
                <FolderGit2 size={32} />
              </div>
              <h2 className="card-title text-2xl">{stats.totalProjects}</h2>
              <p className="text-sm text-gray-500">Projets créés</p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-sm border border-base-300 hover:shadow-md transition">
            <div className="card-body items-center text-center">
              <div className="text-info text-4xl mb-2">
                <ListTodo size={32} />
              </div>
              <h2 className="card-title text-2xl">{stats.totalTasks}</h2>
              <p className="text-sm text-gray-500">Tâches totales</p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-sm border border-base-300 hover:shadow-md transition">
            <div className="card-body items-center text-center">
              <div className="text-warning text-4xl mb-2">
                <Clock size={32} />
              </div>
              <h2 className="card-title text-2xl">{stats.inProgressTasks}</h2>
              <p className="text-sm text-gray-500">En cours</p>
            </div>
          </div>

          <div className="card bg-base-100 shadow-sm border border-base-300 hover:shadow-md transition">
            <div className="card-body items-center text-center">
              <div className="text-success text-4xl mb-2">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="card-title text-2xl">{stats.completedTasks}</h2>
              <p className="text-sm text-gray-500">Terminées</p>
            </div>
          </div>
        </div>

        {stats.totalTasks > 0 && (
          <div className="card bg-base-100 shadow-sm border border-base-300">
            <div className="card-body">
              <h2 className="card-title text-lg mb-6">Progression globale des tâches</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-success" />
                      <span className="font-semibold">Tâches complétées</span>
                    </div>
                    <span className="text-gray-500 font-bold">{stats.completedTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-success w-full h-3" 
                    value={stats.completedTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-gray-400 mt-1">{Math.round((stats.completedTasks / stats.totalTasks) * 100)}% complétées</p>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-warning" />
                      <span className="font-semibold">Tâches en cours</span>
                    </div>
                    <span className="text-gray-500 font-bold">{stats.inProgressTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-warning w-full h-3" 
                    value={stats.inProgressTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-gray-400 mt-1">{Math.round((stats.inProgressTasks / stats.totalTasks) * 100)}% en cours</p>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <ListTodo size={16} className="text-error" />
                      <span className="font-semibold">À faire</span>
                    </div>
                    <span className="text-gray-500 font-bold">{stats.toDoTasks}/{stats.totalTasks}</span>
                  </div>
                  <progress 
                    className="progress progress-error w-full h-3" 
                    value={stats.toDoTasks} 
                    max={stats.totalTasks}
                  ></progress>
                  <p className="text-xs text-gray-400 mt-1">{Math.round((stats.toDoTasks / stats.totalTasks) * 100)}% à faire</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <dialog id="my_modal_3" className="modal modal-bottom sm:modal-middle">
          <div className="modal-box w-full sm:w-auto">
            <form method="dialog">
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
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
                value={descrition}
                onChange={(e) => setDescription(e.target.value)}
                className="textarea textarea-bordered textarea-sm sm:textarea-md border border-base-300 w-full min-h-24 sm:min-h-32 placeholder:text-xs sm:placeholder:text-sm"
                required
              ></textarea>
              <button className="btn btn-primary btn-sm sm:btn-md w-full" onClick={handleSubmit}>
                Créer le projet
              </button>
            </div>
          </div>
        </dialog>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold">Mes Projets</h2>
            <span className="badge badge-lg">{stats.totalProjects}</span>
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
