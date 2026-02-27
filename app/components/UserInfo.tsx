import React, { FC } from 'react'
import Image from 'next/image'

interface UserInfoProps {
    role: string
    email: string | null
    name: string | null
}

const UserInfo: FC<UserInfoProps> = ({ role, email, name }) => {
    return (
        <div className='flex items-center gap-2 sm:gap-3'>
            <div className='avatar flex-shrink-0'>
                <div className='ring-primary ring-offset-base-100 w-8 sm:w-10 rounded-full ring ring-offset-2'>
                    <Image
                        src={'/profile.avif'}
                        alt={'profile image'}
                        height={40}
                        width={40}
                        className='w-full h-full'
                    />
                </div>
            </div>
            <div className='flex flex-col min-w-0 flex-1'>
                <span className='text-xs text-gray-400'>{role}</span>
                <span className='text-xs sm:text-sm truncate'>{email || ""}</span>
                <span className='text-xs sm:text-sm italic font-bold truncate'>{name || ""}</span>
            </div>
        </div>
    )
}

export default UserInfo