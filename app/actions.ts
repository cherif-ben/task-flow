"use server"

import prisma from "@/lib/prisma";
import { ProjectRole } from "@/lib/generated/prisma";
import { randomBytes } from "crypto";


async function sendCollaboratorInvitationEmail(params: {
    to: string
    projectName: string
    inviteCode: string
}) {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.RESEND_FROM_EMAIL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    if (!apiKey || !from) {
        console.warn("Email non envoyé: RESEND_API_KEY ou RESEND_FROM_EMAIL manquant")
        return
    }

    const subject = `Invitation au projet ${params.projectName}`
    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Vous avez été invité à collaborer</h2>
        <p>Projet: <strong>${params.projectName}</strong></p>
        <p>Code d'invitation: <strong>${params.inviteCode}</strong></p>
        <p>Connectez-vous à TaskFlow puis collez ce code dans la section Mes Projets.</p>
        <p><a href="${appUrl}/sign-in">Accéder à TaskFlow</a></p>
      </div>
    `

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: [params.to],
            subject,
            html,
        }),
    })

    if (!response.ok) {
        const payload = await response.text()
        throw new Error(`Envoi email échoué: ${payload}`)
    }
}

export async function checkAndAddUser(email: string, name: string) {
    if (!email) return
    try {
        const existingUser = await prisma.user.findUnique({
            where: {
                email: email
            }
        })
        if (!existingUser && name) {
            await prisma.user.create({
                data: {
                    email,
                    name
                }
            })
        }
    } catch (error) {
        console.error("Erreur lors de la vérification de l'utilisateur:", error);
    }
}

function generateUniqueCode(): string {
    return randomBytes(6).toString('hex')
}

export async function createProject(name: string, description: string, email: string) {
    try {
        if (!name.trim()) {
            throw new Error("Le nom du projet est obligatoire");
        }
        const normalizedEmail = email.trim().toLowerCase()
        if (!normalizedEmail) {
            throw new Error("Email utilisateur invalide");
        }

        const inviteCode = generateUniqueCode()
        const existingUser = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        })

        const user = existingUser ?? await prisma.user.create({
            data: {
                email: normalizedEmail,
                name: normalizedEmail.split("@")[0] || "Utilisateur",
            }
        })

        const newProject = await prisma.project.create({
            data: {
                name,
                description,
                inviteCode,
                createdById: user.id
            }
        })

        // Le créateur doit aussi être collaborateur pour apparaître dans les assignations.
        await prisma.projectUser.create({
            data: {
                userId: user.id,
                projectId: newProject.id,
                role: ProjectRole.ADMIN,
            }
        })
        return newProject;
    } catch (error) {
        console.error("Erreur lors de la création du projet:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la création du projet")
    }
}

export async function getProjectsCreatedByUser(email: string) {
    try {

        const projects = await prisma.project.findMany({
            where: {
                createdBy: { email }
            },
            include: {
                createdBy: true,
                tasks: {
                    include: {
                        user: true,
                        createdBy: true
                    }
                },
                users: {
                    select: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        })

        const formattedProjects = projects.map((project) => ({
            ...project,
            users: project.users.map((userEntry) => userEntry.user)
        }))

        return formattedProjects

    } catch (error) {
        console.error("Erreur lors de la récupération des projets:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des projets")
    }
}


export async function deleteProjectById(projectId: string, requesterEmail: string) {
    try {
        const normalizedEmail = requesterEmail.trim().toLowerCase()
        if (!normalizedEmail) {
            throw new Error("Utilisateur non identifié")
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: { createdBy: true },
        })

        if (!project) {
            throw new Error("Projet non trouvé")
        }

        if (project.createdBy.email.toLowerCase() !== normalizedEmail) {
            throw new Error("Seul le créateur du projet peut supprimer ce projet")
        }

        await prisma.project.delete({
            where: {
                id: projectId
            }
        })
        console.log(`Projet avec l'ID ${projectId} supprimé avec succès.`);
    } catch (error) {
        console.error("Erreur lors de la suppression du projet:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la suppression du projet")
    }
}

export async function addUserToProject(email: string, inviteCode: string, role: ProjectRole = ProjectRole.MEMBER) {
    try {
        if (role === ProjectRole.ADMIN) {
            throw new Error("Le rôle ADMIN est réservé au créateur du projet");
        }

        const project = await prisma.project.findUnique({
            where: { inviteCode }
        })

        if (!project) {
            throw new Error('Projet non trouvé');
        }

        const user = await prisma.user.findUnique({
            where: { email }
        })

        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }

        const existingAssociation = await prisma.projectUser.findUnique({
            where: {
                userId_projectId: {
                    userId: user.id,
                    projectId: project.id
                }
            }
        })

        if (existingAssociation) {
            throw new Error('Utilisateur déjà associé à ce projet');
        }

        await prisma.projectUser.create({
            data: {
                userId: user.id,
                projectId: project.id,
                role,
            }
        })
        return 'Utilisateur ajouté au projet avec succès';
    } catch (error) {
        console.error("Erreur lors de l'ajout au projet:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de l'ajout au projet")
    }
}

export async function getProjectsAssociatedWithUser(email: string) {
    try {

        const projects = await prisma.project.findMany({
            where: {
                users: {
                    some: {
                        user: {
                            email
                        }
                    }
                }
            },
            include: {
                createdBy: true,
                tasks: true,
                users: {
                    select: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            }
                        }
                    }
                }
            }

        })

        const formattedProjects = projects.map((project) => ({
            ...project,
            users: project.users.map((userEntry) => userEntry.user)
        }))

        return formattedProjects

    } catch (error) {
        console.error("Erreur lors de la récupération des projets associés:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des projets associés")
    }
}

export async function getProjectInfo(idProject: string, details: boolean) {
    try {
        const project = await prisma.project.findUnique({
            where: {
                id: idProject
            },
            include: details ? {
                tasks: {
                    include: {
                        user: true,
                        createdBy: true
                    }
                },
                users: {
                    select: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            }
                        }
                    }
                },
                createdBy: true
            } : undefined,
        })

        if (!project) {
            throw new Error('Projet non trouvé');
        }

        return project
    } catch (error) {
        console.error("Erreur lors de la récupération du projet:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération du projet")
    }
}

export async function getProjectUsers(idProject: string) {
    try {
        const projectWithUsers = await prisma.project.findUnique({
            where: {
                id: idProject
            },
            include: {
                createdBy: true,
                users: {
                    include: {
                        user: true,
                    }
                },
            }

        })

        if (!projectWithUsers) {
            return []
        }

        const relationUsers = projectWithUsers.users.map((projectUser => projectUser.user))
        const allUsers = [projectWithUsers.createdBy, ...relationUsers]
        const dedupedUsers = Array.from(new Map(allUsers.map((user) => [user.id, user])).values())

        return dedupedUsers

    } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs du projet:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des utilisateurs du projet")
    }
}

export async function addCollaboratorToProjectByEmail(
    projectId: string,
    collaboratorEmail: string,
    requesterEmail: string,
    role: ProjectRole = ProjectRole.MEMBER
) {
    try {
        const normalizedEmail = collaboratorEmail.trim().toLowerCase()
        const normalizedRequesterEmail = requesterEmail.trim().toLowerCase()
        if (!normalizedEmail) {
            throw new Error("Email collaborateur invalide")
        }
        if (!normalizedRequesterEmail) {
            throw new Error("Utilisateur non identifié")
        }
        if (role === ProjectRole.ADMIN) {
            throw new Error("Le rôle ADMIN est réservé au créateur du projet")
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: { createdBy: true },
        })

        if (!project) {
            throw new Error("Projet non trouvé")
        }

        if (project.createdBy.email.toLowerCase() !== normalizedRequesterEmail) {
            throw new Error("Seul l'admin du projet peut ajouter des collaborateurs")
        }

        let collaborator = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        })

        if (!collaborator) {
            const defaultName = normalizedEmail.split("@")[0] || "Collaborateur"
            collaborator = await prisma.user.create({
                data: {
                    email: normalizedEmail,
                    name: defaultName,
                },
            })
        }

        await prisma.projectUser.upsert({
            where: {
                userId_projectId: {
                    userId: collaborator.id,
                    projectId,
                },
            },
            update: { role },
            create: {
                userId: collaborator.id,
                projectId,
                role,
            },
        })

        await sendCollaboratorInvitationEmail({
            to: normalizedEmail,
            projectName: project.name,
            inviteCode: project.inviteCode,
        })

        return collaborator
    } catch (error) {
        console.error("Erreur lors de l'ajout d'un collaborateur:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de l'ajout d'un collaborateur")
    }
}

export async function createTask(
    name: string,
    description: string,
    dueDate: Date | null,
    projectId: string,
    createdByEmail: string,
    assignToEmail: string | string[] | undefined
) {

    try {
        if (!name.trim()) {
            throw new Error("Le nom de la tâche est obligatoire");
        }
        if (!description.trim()) {
            throw new Error("La description de la tâche est obligatoire");
        }
        const createdBy = await prisma.user.findUnique({
            where: { email: createdByEmail }
        })

        if (!createdBy) {
            throw new Error(`Utilisateur avec l'email ${createdByEmail} introuvable`);
        }

        const emails = Array.isArray(assignToEmail)
            ? assignToEmail.filter(Boolean)
            : assignToEmail
                ? [assignToEmail]
                : []

        if (emails.length === 0) {
            const newTask = await prisma.task.create({
                data: {
                    name,
                    description,
                    dueDate,
                    projectId,
                    createdById: createdBy.id,
                    userId: createdBy.id
                }
            })
            console.log('Tâche créée avec succès:', newTask);
            return newTask;
        }

        const uniqueEmails = [...new Set(emails)]
        const assignedUsers = await prisma.user.findMany({
            where: { email: { in: uniqueEmails } }
        })

        const assignedUserMap = new Map(assignedUsers.map((user) => [user.email, user.id]))
        const missingEmails = uniqueEmails.filter((email) => !assignedUserMap.has(email))
        if (missingEmails.length > 0) {
            throw new Error(`Utilisateur(s) introuvable(s): ${missingEmails.join(", ")}`);
        }

        const createdTasks = await prisma.$transaction(
            uniqueEmails.map((email) =>
                prisma.task.create({
                    data: {
                        name,
                        description,
                        dueDate,
                        projectId,
                        createdById: createdBy.id,
                        userId: assignedUserMap.get(email)!
                    }
                })
            )
        )

        console.log(`${createdTasks.length} tâche(s) créée(s) avec succès`);
        return createdTasks;
    } catch (error) {
        console.error("Erreur lors de la création de la tâche:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la création de la tâche")
    }

}
export async function deleteTaskById(taskId: string, requesterEmail: string) {
    try {
        const normalizedEmail = requesterEmail.trim().toLowerCase()
        if (!normalizedEmail) {
            throw new Error("Utilisateur non identifié")
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: {
                createdBy: true,
                project: {
                    include: {
                        createdBy: true,
                    }
                }
            },
        })

        if (!task) {
            throw new Error("Tâche non trouvée")
        }

        const taskCreatorEmail = task.createdBy.email.toLowerCase()
        const projectAdminEmail = task.project.createdBy.email.toLowerCase()
        const canDelete = normalizedEmail === taskCreatorEmail || normalizedEmail === projectAdminEmail

        if (!canDelete) {
            throw new Error("Seul le créateur de la tâche ou l'admin du projet peut la supprimer")
        }

        await prisma.task.delete({
            where: {
                id: taskId
            }
        })
    } catch (error) {
        console.error("Erreur lors de la suppression de la tâche:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la suppression de la tâche")
    }
}

export const getTaskDetails = async (taskId: string) => {
    try {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: {
                project: true,
                user: true,
                createdBy: true
            }
        })
        if (!task) {
            throw new Error('Tâche non trouvée');
        }

        return task

    } catch (error) {
        console.error("Erreur lors de la récupération des détails de la tâche:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération de la tâche")
    }
}

export const updateTaskStatus = async (
    taskId: string,
    newStatus: string,
    solutionDescription?: string,
    requesterEmail?: string
) => {
    try {
        const existingTask = await prisma.task.findUnique({
            where: {
                id: taskId
            },
            include: {
                user: true,
                createdBy: true,
            },
        })

        if (!existingTask) {
            throw new Error('Tâche non trouvée');
        }

        if (requesterEmail) {
            const normalizedEmail = requesterEmail.trim().toLowerCase()
            const assigneeEmail = existingTask.user?.email?.toLowerCase()
            const creatorEmail = existingTask.createdBy.email.toLowerCase()
            const canUpdate = normalizedEmail !== "" && (normalizedEmail === assigneeEmail || normalizedEmail === creatorEmail)

            if (!canUpdate) {
                throw new Error("Vous n'êtes pas autorisé à modifier ce statut")
            }
        }

        if (newStatus === "Done" && solutionDescription) {
            await prisma.task.update({
                where: { id: taskId },
                data: {
                    status: newStatus,
                    solutionDescription,
                    creatorDoneViewedAt: existingTask.status === "Done" ? existingTask.creatorDoneViewedAt : null,
                }
            })
        } else if (newStatus === "Done") {
            await prisma.task.update({
                where: { id: taskId },
                data: {
                    status: newStatus,
                    creatorDoneViewedAt: existingTask.status === "Done" ? existingTask.creatorDoneViewedAt : null,
                }
            })
        } else {
            await prisma.task.update({
                where: { id: taskId },
                data: {
                    status: newStatus,
                    creatorDoneViewedAt: null,
                }
            })
        }
    } catch (error) {
        console.error("Erreur lors de la mise à jour du statut:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la mise à jour du statut")
    }
}

export async function getTasksAssignedToUser(email: string) {
    try {
        const tasks = await prisma.task.findMany({
            where: {
                user: {
                    email
                }
            },
            include: {
                project: true,
                user: true,
                createdBy: true
            },
            orderBy: [
                { dueDate: "asc" },
                { name: "asc" }
            ]
        })

        return tasks
    } catch (error) {
        console.error("Erreur lors de la récupération des tâches assignées:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des tâches assignées")
    }
}

export async function getTaskAssignmentNotifications(email: string) {
    try {
        const normalizedEmail = email.trim().toLowerCase()
        if (!normalizedEmail) {
            return []
        }

        const tasks = await prisma.task.findMany({
            where: {
                user: { email: normalizedEmail },
                createdBy: { email: { not: normalizedEmail } },
                status: { not: "Done" },
                assigneeViewedAt: null,
            },
            include: {
                project: true,
                createdBy: true,
            },
            orderBy: [
                { dueDate: "asc" },
                { name: "asc" },
            ],
            take: 20,
        })

        return tasks
    } catch (error) {
        console.error("Erreur lors de la récupération des notifications:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des notifications")
    }
}

export async function getTaskCompletionNotifications(email: string) {
    try {
        const normalizedEmail = email.trim().toLowerCase()
        if (!normalizedEmail) {
            return []
        }

        const tasks = await prisma.task.findMany({
            where: {
                createdBy: { email: normalizedEmail },
                status: "Done",
                creatorDoneViewedAt: null,
                user: {
                    is: {
                        email: { not: normalizedEmail },
                    },
                },
            },
            include: {
                project: true,
                createdBy: true,
                user: true,
            },
            orderBy: [
                { dueDate: "asc" },
                { name: "asc" },
            ],
            take: 20,
        })

        return tasks
    } catch (error) {
        console.error("Erreur lors de la récupération des notifications de tâche terminée:", error)
        throw error instanceof Error ? error : new Error("Erreur lors de la récupération des notifications de tâche terminée")
    }
}

export async function markTaskAssignmentAsViewed(taskId: string, viewerEmail: string) {
    try {
        const normalizedEmail = viewerEmail.trim().toLowerCase()
        if (!normalizedEmail) {
            return
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { user: true },
        })

        if (!task || !task.user?.email) {
            return
        }

        if (task.user.email.toLowerCase() !== normalizedEmail) {
            return
        }

        if (task.assigneeViewedAt) {
            return
        }

        await prisma.task.update({
            where: { id: taskId },
            data: { assigneeViewedAt: new Date() },
        })
    } catch (error) {
        console.error("Erreur lors du marquage de notification vue:", error)
    }
}

export async function markTaskCompletionAsViewed(taskId: string, viewerEmail: string) {
    try {
        const normalizedEmail = viewerEmail.trim().toLowerCase()
        if (!normalizedEmail) {
            return
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { createdBy: true },
        })

        if (!task || !task.createdBy?.email) {
            return
        }

        if (task.status !== "Done") {
            return
        }

        if (task.createdBy.email.toLowerCase() !== normalizedEmail) {
            return
        }

        if (task.creatorDoneViewedAt) {
            return
        }

        await prisma.task.update({
            where: { id: taskId },
            data: { creatorDoneViewedAt: new Date() },
        })
    } catch (error) {
        console.error("Erreur lors du marquage de notification de tâche terminée vue:", error)
    }
}
