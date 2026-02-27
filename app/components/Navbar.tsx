"use client"
import { UserButton, useUser } from '@clerk/nextjs'
import React, { useEffect } from 'react'
import { checkAndAddUser } from '../actions'

const Navbar = () => {
    const { user } = useUser()

    useEffect(() => {
        if (user?.primaryEmailAddress?.emailAddress && user?.fullName) {
          checkAndAddUser(user?.primaryEmailAddress?.emailAddress ,user?.fullName )
        }
    }, [user])

    return (
        <div className='bg-base-100 border-b border-base-300 px-4 sm:px-8 md:px-[10%] py-3 sm:py-4'>
            <div className='flex justify-between items-center'>
                <div className='flex-1'>
                    <h2 className='text-lg sm:text-xl md:text-2xl font-semibold'>
                        Bienvenue, <span className='text-primary'>{user?.firstName || "utilisateur"}</span>
                    </h2>
                </div>

                <div className='flex items-center gap-2 sm:gap-4'>
                    <UserButton />
                </div>
            </div>
        </div>
    )
}

export default Navbar