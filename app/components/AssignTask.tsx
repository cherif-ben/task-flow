
"use client";

import React, { FC, useState } from 'react'
import UserInfo from './UserInfo';
import { ProjectRole, User } from '@/lib/generated/prisma';
import { Check, Plus, X } from 'lucide-react';
import { addCollaboratorToProjectByEmail } from '@/app/actions';
import { toast } from 'react-toastify';

interface AssignTaskProps {
    users: User[];
    projectId: string;
    requesterEmail: string;
    canManageCollaborators: boolean;
    onAssignTask : (emails : string[]) => void;
    onCollaboratorsUpdated: () => void;
}

const AssignTask: FC<AssignTaskProps> = ({
    users,
    projectId,
    requesterEmail,
    canManageCollaborators,
    onAssignTask,
    onCollaboratorsUpdated,
}) => {
    const modalId = "assign_task_modal"

    const [selectedUsers, setSelectedUsers] = useState<User[]>([])
    const [extraEmail, setExtraEmail] = useState("")
    const [extraEmails, setExtraEmails] = useState<string[]>([])
    const [newCollaboratorEmail, setNewCollaboratorEmail] = useState("")
    const [newCollaboratorRole, setNewCollaboratorRole] = useState<ProjectRole>(ProjectRole.MEMBER)

    const handleToggleUser = (user: User) => {
        setSelectedUsers((prev) => {
            if (prev.some((u) => u.id === user.id)) {
                return prev.filter((u) => u.id !== user.id)
            }
            return [...prev, user]
        })
    }

    const handleAddEmail = () => {
        const email = extraEmail.trim().toLowerCase()
        if (!email) return
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return
        }
        if (extraEmails.includes(email) || selectedUsers.some((u) => u.email?.toLowerCase() === email)) {
            setExtraEmail("")
            return
        }
        setExtraEmails((prev) => [...prev, email])
        setExtraEmail("")
    }

    const handleRemoveExtraEmail = (email: string) => {
        setExtraEmails((prev) => prev.filter((item) => item !== email))
    }

    const handleAssign = () => {
        const selectedEmails = selectedUsers
            .map((user) => user.email)
            .filter((email): email is string => Boolean(email))
            .map((email) => email.toLowerCase())

        const allEmails = [...new Set([...selectedEmails, ...extraEmails])]
        onAssignTask(allEmails)
        const modal = document.getElementById(modalId) as HTMLDialogElement
        if (modal) {
            modal.close()
        }
    }

    const handleAddCollaboratorToProject = async () => {
        const email = newCollaboratorEmail.trim().toLowerCase()
        if (!email) {
            toast.error("Entrez un email valide")
            return
        }

        try {
            await addCollaboratorToProjectByEmail(projectId, email, requesterEmail, newCollaboratorRole)
            setNewCollaboratorEmail("")
            setNewCollaboratorRole(ProjectRole.MEMBER)
            toast.success("Collaborateur ajouté. Une notification email a été envoyée si la messagerie est configurée.")
            onCollaboratorsUpdated()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Impossible d'ajouter ce collaborateur")
        }
    }

    return (
        <div className='w-full'>
            <div
                className="cursor-pointer border border-base-300 p-3 sm:p-5 rounded-xl w-full" onClick={() => (document.getElementById(modalId) as HTMLDialogElement).showModal()}>
                <UserInfo
                    role={`Assigné à (${selectedUsers.length + extraEmails.length})`}
                    email={(selectedUsers.length + extraEmails.length) > 0 ? `${selectedUsers.length + extraEmails.length} personne(s) sélectionnée(s)` : "Personne"}
                    name={selectedUsers.map((user) => user.name).filter(Boolean).join(", ")}
                />
            </div>

            <dialog id={modalId} className="modal modal-bottom sm:modal-middle">
                <div className="modal-box w-full sm:w-auto">
                                        <form method="dialog">
                                                <button type="submit" className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                                                    <X size={16} />
                                                </button>
                                        </form>
                    <h3 className="font-bold text-sm sm:text-lg mb-3">Choisissez un ou plusieurs collaborateurs</h3>
                    {canManageCollaborators && (
                        <div className="mb-3 p-3 border border-base-300 rounded-lg space-y-2">
                            <p className="text-xs text-gray-500">Ajouter une personne au projet</p>
                            <div className="flex items-center gap-2">
                                <input
                                    type="email"
                                    value={newCollaboratorEmail}
                                    onChange={(e) => setNewCollaboratorEmail(e.target.value)}
                                    placeholder="nouveau.collaborateur@email.com"
                                    className="input input-bordered input-sm w-full"
                                />
                                <select
                                    value={newCollaboratorRole}
                                    onChange={(e) => setNewCollaboratorRole(e.target.value as ProjectRole)}
                                    className="select select-bordered select-sm w-28"
                                >
                                    <option value={ProjectRole.MEMBER}>Membre</option>
                                    <option value={ProjectRole.MANAGER}>Manager</option>
                                    <option value={ProjectRole.VIEWER}>Observateur</option>
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-primary"
                                    onClick={handleAddCollaboratorToProject}
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                    )}
                    <div className="mb-3">
                        <label className="text-xs text-gray-500 mb-1 block">
                            Ajouter un autre email
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="email"
                                value={extraEmail}
                                onChange={(e) => setExtraEmail(e.target.value)}
                                placeholder="collaborateur@email.com"
                                className="input input-bordered input-sm w-full"
                            />
                            <button
                                type="button"
                                className="btn btn-sm"
                                onClick={handleAddEmail}
                            >
                                <Plus className="w-4" />
                            </button>
                        </div>
                        {extraEmails.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {extraEmails.map((email) => (
                                    <span key={email} className="badge badge-outline gap-1">
                                        {email}
                                        <button type="button" onClick={() => handleRemoveExtraEmail(email)}>
                                            <X className="w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {users.map((user) => (
                            <div
                                onClick={() => handleToggleUser(user)}
                                className={`cursor-pointer border p-3 sm:p-5 rounded-xl w-full transition ${
                                    selectedUsers.some((u) => u.id === user.id)
                                        ? "border-primary bg-primary/5"
                                        : "border-base-300 hover:bg-base-100"
                                }`}
                                key={user.id}>
                                <div className='flex items-center justify-between gap-3'>
                                    <UserInfo
                                        role="Assigné à"
                                        email={user.email || null}
                                        name={user.name || null}
                                    />
                                    {selectedUsers.some((u) => u.id === user.id) && (
                                        <span className='badge badge-primary badge-sm'>
                                            <Check className='w-3' />
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="btn btn-primary btn-sm sm:btn-md w-full mt-4"
                        onClick={handleAssign}
                    >
                        Assigner ({selectedUsers.length + extraEmails.length})
                    </button>
                </div>
            </dialog>
        </div>
    )
}

export default AssignTask
