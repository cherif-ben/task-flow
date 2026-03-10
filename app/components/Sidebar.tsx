"use client"

import React, { useEffect, useState } from "react";
import { LayoutDashboard, FolderGit2, ListTodo, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { useClerk, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useUser();
  const { signOut } = useClerk();
  const pathname = usePathname();

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [isOpen]);

  const menuItems = [
    {
      label: "Tableau de Bord",
      href: "/dashboard",
      icon: <LayoutDashboard size={20} />
    },
    {
      label: "Mes Projets",
      href: "/general-projects",
      icon: <FolderGit2 size={20} />
    },
    {
      label: "Mes Tâches",
      href: "/my-tasks",
      icon: <ListTodo size={20} />
    },
  ];

  const isItemActive = (href: string) => {
    if (href === "/general-projects") {
      return pathname === "/general-projects" || pathname.startsWith("/project/");
    }
    if (href === "/my-tasks") {
      return pathname === "/my-tasks" || pathname.startsWith("/task-detail/");
    }
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname.startsWith("/completed-tasks") || pathname.startsWith("/collaborators");
    }
    return pathname === href;
  };

  return (
    <>
      {/* Toggle Button for Mobile */}
      <button
        type="button"
        aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
        className="fixed top-3 left-3 z-50 md:hidden btn btn-circle btn-sm bg-base-100/90 backdrop-blur border border-base-300 shadow"
        onClick={toggleSidebar}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-[85vw] max-w-72 bg-base-100/85 backdrop-blur-xl border-r border-base-300/70 shadow-xl transition-transform duration-300 z-40 md:sticky md:top-0 md:shadow-none md:w-20 lg:w-64 md:translate-x-0 md:z-auto flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo/Brand */}
        <div className="p-4 lg:p-6 border-b border-base-300">
          <h1 className="font-black tracking-tight text-primary md:text-center lg:text-left leading-none">
            <span className="text-xl sm:text-2xl md:hidden lg:inline">TaskFlow</span>
            <span className="hidden md:inline lg:hidden text-lg">TF</span>
          </h1>
          <p className="text-xs text-base-content/60 mt-1 hidden lg:block">Gestion de projets</p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeSidebar}
                title={item.label}
                className={`flex items-center md:justify-center lg:justify-start gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? "bg-primary text-primary-content shadow-md" : "text-base-content/80 hover:bg-base-200 hover:text-primary"}`}
              >
                {item.icon}
                <span className="font-medium md:hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separator */}
        <div className="border-t border-base-300 px-4 my-4"></div>

        {/* User Section */}
        <div className="p-4 space-y-3">
          <div className="bg-base-100/80 border border-base-300 rounded-xl p-3">
            <p className="text-xs text-base-content/60 hidden lg:block">Connecté en tant que</p>
            <p className="text-sm font-semibold text-base-content truncate hidden lg:block">
              {user?.firstName || "Utilisateur"}
            </p>
            <p className="text-xs text-base-content/60 truncate hidden lg:block">
              {user?.primaryEmailAddress?.emailAddress || ""}
            </p>
            <p className="text-xs font-semibold text-base-content/80 text-center lg:hidden">
              {user?.firstName || "User"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/sign-in" })}
            title="Déconnexion"
            className="w-full flex items-center justify-center lg:justify-start gap-2 px-4 py-2 rounded-xl text-base-content/80 hover:bg-base-200 hover:text-error transition-all duration-200"
          >
            <LogOut size={18} />
            <span className="font-medium md:hidden lg:inline">Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
