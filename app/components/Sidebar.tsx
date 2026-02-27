"use client"

import React, { useState } from "react";
import { LayoutDashboard, FolderGit2, ListTodo, Settings, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useUser();
  const pathname = usePathname();

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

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
      href: "/general-projects",
      icon: <ListTodo size={20} />
    },
  ];

  return (
    <>
      {/* Toggle Button for Mobile */}
      <button
        className="fixed top-4 left-4 z-50 md:hidden btn btn-circle btn-ghost"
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
        className={`fixed left-0 top-0 h-screen w-64 bg-base-200 border-r border-base-300 transition-transform duration-300 z-40 md:relative md:translate-x-0 md:z-auto flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo/Brand */}
        <div className="p-6 border-b border-base-300">
          <h1 className="text-2xl font-bold text-primary">TaskFlow</h1>
          <p className="text-xs text-gray-500 mt-1">Gestion de projets</p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? "bg-primary text-white" : "text-gray-700 hover:bg-base-300 hover:text-primary"}`}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separator */}
        <div className="border-t border-base-300 px-4 my-4"></div>

        {/* User Section */}
        <div className="p-4 space-y-3">
          <div className="bg-base-100 rounded-lg p-3">
            <p className="text-xs text-gray-500">Connecté en tant que</p>
            <p className="text-sm font-semibold text-gray-800 truncate">
              {user?.firstName || "Utilisateur"}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {user?.primaryEmailAddress?.emailAddress || ""}
            </p>
          </div>

          <button className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-base-300 hover:text-error transition-all duration-200">
            <LogOut size={18} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
