"use client"
import React, { useEffect, useState } from 'react'
import Wrapper from '../components/Wrapper'
import { SquarePlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { addUserToProject, deleteProjectById, getProjectsAssociatedWithUser, getProjectsCreatedByUser } from '../actions'
import { useUser } from '@clerk/nextjs'
import { Project } from '@/type'
import ProjectComponent from '../components/ProjectComponent'
import EmptyState from '../components/EmptyState'
import { ProjectRole } from '@/lib/generated/prisma'

const Page = () => {
    const { user } = useUser()
    const email = user?.primaryEmailAddress?.emailAddress as string
    const normalizedEmail = email?.trim().toLowerCase() || ""
    const [inviteCode, setInviteCode] = useState("")
    const [selectedRole, setSelectedRole] = useState<ProjectRole>(ProjectRole.MEMBER)
    const [associatedProjects, setAssociatedProjects] = useState<Project[]>([])

    const fetchProjects = async (email: string) => {
        try {
            const [associated, created] = await Promise.all([
                getProjectsAssociatedWithUser(email),
                getProjectsCreatedByUser(email),
            ])
            const all = [...associated, ...created]
            const uniqueProjects = Array.from(new Map(all.map((project) => [project.id, project])).values())
            setAssociatedProjects(uniqueProjects)
        } catch {
            toast.error("Erreur lors du chargement des projets:");
        }
    }

    useEffect(() => {
        if (normalizedEmail) {
            const timer = setTimeout(() => {
                void fetchProjects(normalizedEmail)
            }, 0)
            return () => clearTimeout(timer)
        }
    }, [normalizedEmail])

    const handleSubmit = async () => {
        try {
            if (inviteCode.trim() !== "") {
                await addUserToProject(normalizedEmail, inviteCode.trim(), selectedRole)
                void fetchProjects(normalizedEmail)
                setInviteCode("")
                setSelectedRole(ProjectRole.MEMBER)
                toast.success("Vous pouvez maintenant collaborer sur ce projet");
            } else {
                toast.error('Il manque le code du projet');
            }
        } catch {
            toast.error("Code invalide ou vous appartenez déjà au projet");
        }
    }

    const deleteProject = async (projectId: string) => {
        try {
            if (!normalizedEmail) {
                toast.error("Utilisateur non identifié")
                return
            }
            await deleteProjectById(projectId, normalizedEmail)
            void fetchProjects(normalizedEmail)
            toast.success("Projet supprimé !")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erreur lors de la suppression du projet")
        }
    }

    return (
        <Wrapper>
            <div className='space-y-6'>
                <section className='relative overflow-hidden rounded-2xl border border-base-300/70 bg-base-100/75 backdrop-blur p-5 sm:p-7 shadow-md'>
                    <div className='pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl'></div>
                    <div className='pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-info/10 blur-2xl'></div>
                    <div className='relative'>
                        <h1 className='text-3xl sm:text-4xl font-black tracking-tight'>Mes Projets</h1>
                        <p className='text-base-content/60 text-sm sm:text-base mt-1'>Rejoignez un projet avec un code d&apos;invitation.</p>
                    </div>
                </section>

                <section className='rounded-2xl border border-base-300/70 bg-base-100/80 backdrop-blur p-4 sm:p-5 shadow-sm'>
                    <div className='flex flex-col lg:flex-row lg:items-end gap-3'>
                        <div className='w-full lg:flex-1'>
                            <label className='label pb-1'>
                                <span className='label-text text-sm text-base-content/70'>Code d&apos;invitation</span>
                            </label>
                            <input
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                type="text"
                                placeholder="Entrez votre code"
                                className='w-full p-2 input input-bordered'
                            />
                        </div>
                        <div className='w-full lg:w-auto'>
                            <label className='label pb-1'>
                                <span className='label-text text-sm text-base-content/70'>Rôle</span>
                            </label>
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value as ProjectRole)}
                                className='select select-bordered w-full lg:w-48'
                            >
                                <option value={ProjectRole.MEMBER}>Membre</option>
                                <option value={ProjectRole.MANAGER}>Manager</option>
                                <option value={ProjectRole.VIEWER}>Observateur</option>
                            </select>
                        </div>
                        <button type="button" className='btn btn-primary w-full lg:w-auto' onClick={handleSubmit}>
                            Rejoindre <SquarePlus className='w-4' />
                        </button>
                    </div>
                </section>

                <div>
                    {associatedProjects.length > 0 ? (
                        <ul className="w-full grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {associatedProjects.map((project) => (
                                <li key={project.id}>
                                    <ProjectComponent
                                        project={project}
                                        admin={project.createdBy?.email?.trim().toLowerCase() === normalizedEmail ? 1 : 0}
                                        style={true}
                                        onDelete={deleteProject}
                                    ></ProjectComponent>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className='rounded-2xl border border-base-300/70 bg-base-100/80 p-4 sm:p-6'>
                            <EmptyState
                                imageSrc='/empty-project.png'
                                imageAlt="Picture of an empty project"
                                message="Aucun projet associé"
                            />
                        </div>
                    )}
                </div>
            </div>
        </Wrapper>
    )
}

export default Page
