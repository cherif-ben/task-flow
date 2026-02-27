
import React, { FC, useState } from 'react'
import UserInfo from './UserInfo';
import { User } from '../generated/prisma/client';
import { X } from 'lucide-react';

interface AssignTaskProps {
    users: User[];
    projectId: string;
    onAssignTask : (user : User) => void;
}

const AssignTask: FC<AssignTaskProps> = ({ users, projectId , onAssignTask }) => {

    const [selectedUser, setSelectedUser] = useState<User | null>(null)

    const handleAssign = (user: User) => {
        setSelectedUser(user)
        onAssignTask(user)
        const modal = document.getElementById('my_modal_3') as HTMLDialogElement
        if (modal) {
            modal.close()
        }
    }

    return (
        <div className='w-full'>
            <div
                className="cursor-pointer border border-base-300 p-3 sm:p-5 rounded-xl w-full" onClick={() => (document.getElementById('my_modal_3') as HTMLDialogElement).showModal()}>
                <UserInfo
                    role="Assigné à"
                    email={selectedUser?.email || "Personne"}
                    name={selectedUser?.name || ""}
                />
            </div>

            <dialog id="my_modal_3" className="modal modal-bottom sm:modal-middle">
                <div className="modal-box w-full sm:w-auto">
                                        <form method="dialog">
                                                <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                                                    <X size={16} />
                                                </button>
                                        </form>
                    <h3 className="font-bold text-sm sm:text-lg mb-3">Choisissez un collaborateur</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {users.map((user) => (
                            <div
                                onClick={() => handleAssign(user)}
                                className='cursor-pointer border border-base-300 p-3 sm:p-5 rounded-xl w-full hover:bg-base-100 transition'
                                key={user.id}>
                                <UserInfo
                                    role="Assigné à"
                                    email={user.email || null}
                                    name={user.name || null}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </dialog>
        </div>
    )
}

export default AssignTask