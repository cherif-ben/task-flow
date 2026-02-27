"use client";

import { useUser } from "@clerk/nextjs";
import { checkAndAddUser } from "@/app/actions";
import { useEffect } from "react";

export default function UserInitializer() {
  const { user } = useUser();

  useEffect(() => {
    if (user && user.primaryEmailAddress?.emailAddress) {
      checkAndAddUser(
        user.primaryEmailAddress.emailAddress,
        user.fullName || user.primaryEmailAddress.emailAddress
      );
    }
  }, [user]);

  return null;
}
