"use client"
import { UserButton, useUser } from '@clerk/nextjs'
import React, { useCallback, useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { getTaskAssignmentNotifications, getTaskCompletionNotifications } from '../actions'
import Link from 'next/link'

type AssignmentNotification = {
    id: string
    name: string
    dueDate: Date | null
    project: { name: string }
    createdBy: { name: string | null; email: string }
}

const Navbar = () => {
    const { user } = useUser()
    const [assignmentNotifications, setAssignmentNotifications] = useState<AssignmentNotification[]>([])
    const [completionNotifications, setCompletionNotifications] = useState<AssignmentNotification[]>([])
    const email = user?.primaryEmailAddress?.emailAddress as string
    const totalNotifications = assignmentNotifications.length + completionNotifications.length

    const fetchNotifications = useCallback(async () => {
        if (!email) return
        try {
            const [assignmentItems, completionItems] = await Promise.all([
                getTaskAssignmentNotifications(email),
                getTaskCompletionNotifications(email),
            ])
            setAssignmentNotifications(assignmentItems as AssignmentNotification[])
            setCompletionNotifications(completionItems as AssignmentNotification[])
        } catch (error) {
            console.error("Erreur de chargement des notifications:", error)
        }
    }, [email])

    useEffect(() => {
        if (!email) return
        const timer = setTimeout(() => {
            void fetchNotifications()
        }, 0)
        return () => clearTimeout(timer)
    }, [email, fetchNotifications])

    return (
        <header className='bg-base-100/75 backdrop-blur-xl border-b border-base-300/80 pl-14 pr-4 sm:pl-8 sm:pr-8 md:px-[7%] lg:px-[8%] py-3 sm:py-4 sticky top-0 z-30'>
            <div className='flex justify-between items-center'>
                <div className='flex-1'>
                    <h2 className='text-lg sm:text-xl md:text-2xl font-bold tracking-tight'>
                        Bienvenue, <span className='text-primary'>{user?.firstName || "utilisateur"}</span>
                    </h2>
                </div>

                <div className='flex items-center gap-2 sm:gap-4'>
                    <div className="dropdown dropdown-end">
                        <button type="button" tabIndex={0} className="btn btn-ghost btn-circle hover:bg-base-200">
                            <div className="indicator">
                                <Bell className='w-5 h-5' />
                                {totalNotifications > 0 && (
                                    <span className="badge badge-primary badge-xs indicator-item">
                                        {totalNotifications > 9 ? "9+" : totalNotifications}
                                    </span>
                                )}
                            </div>
                        </button>
                        <div tabIndex={0} className="dropdown-content z-[60] mt-2 w-80 max-w-[85vw] rounded-2xl border border-base-300 bg-base-100/95 backdrop-blur shadow-xl">
                            <div className="p-3 border-b border-base-300 font-semibold text-sm">
                                Notifications
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {totalNotifications === 0 ? (
                                    <p className="p-3 text-sm text-base-content/60">Aucune nouvelle notification</p>
                                ) : (
                                    <>
                                        {assignmentNotifications.map((item) => (
                                            <Link
                                                key={`assign-${item.id}`}
                                                href={`/task-detail/${item.id}`}
                                                className="block p-3 border-b border-base-300 hover:bg-base-200/80 transition"
                                            >
                                                <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                                                <p className="text-xs text-base-content/60 line-clamp-1">
                                                    Assignée par {item.createdBy?.name || item.createdBy?.email} - {item.project?.name}
                                                </p>
                                                <p className="text-xs text-base-content/50">
                                                    {item.dueDate ? `Échéance: ${new Date(item.dueDate).toLocaleDateString()}` : "Sans échéance"}
                                                </p>
                                            </Link>
                                        ))}
                                        {completionNotifications.map((item) => (
                                            <Link
                                                key={`done-${item.id}`}
                                                href={`/task-detail/${item.id}`}
                                                className="block p-3 border-b border-base-300 last:border-b-0 hover:bg-base-200/80 transition"
                                            >
                                                <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                                                <p className="text-xs text-base-content/60 line-clamp-1">
                                                    Terminée dans {item.project?.name}
                                                </p>
                                                <p className="text-xs text-base-content/50">
                                                    Cliquez pour voir la solution
                                                </p>
                                            </Link>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <UserButton />
                </div>
            </div>
        </header>
    )
}

export default Navbar
