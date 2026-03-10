"use client";

import { getProjectsCreatedByUser } from "@/app/actions";
import EmptyState from "@/app/components/EmptyState";
import Wrapper from "@/app/components/Wrapper";
import { Project } from "@/type";
import { useUser } from "@clerk/nextjs";
import { Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

type Collaborator = {
  id: string;
  name: string | null;
  email: string | null;
  projects: string[];
};

export default function CollaboratorsPage() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const [projects, setProjects] = useState<Project[]>([]);

  const fetchProjects = useCallback(async () => {
    try {
      if (!email) return;
      const data = (await getProjectsCreatedByUser(email)) as Project[];
      setProjects(data);
    } catch (error) {
      console.error("Erreur lors du chargement des collaborateurs:", error);
      toast.error("Impossible de charger la liste des collaborateurs");
    }
  }, [email]);

  useEffect(() => {
    if (!email) return;
    const timer = setTimeout(() => {
      void fetchProjects();
    }, 0);
    return () => clearTimeout(timer);
  }, [email, fetchProjects]);

  const collaborators = useMemo(() => {
    const ownerEmail = email?.trim().toLowerCase() || "";
    const map = new Map<string, Collaborator>();

    projects.forEach((project) => {
      (project.users || []).forEach((member) => {
        const memberEmail = member.email?.trim().toLowerCase() || "";
        if (!memberEmail || memberEmail === ownerEmail) return;

        const existing = map.get(memberEmail);
        if (existing) {
          if (!existing.projects.includes(project.name)) {
            existing.projects.push(project.name);
          }
          return;
        }

        map.set(memberEmail, {
          id: member.id,
          name: member.name || null,
          email: member.email || null,
          projects: [project.name],
        });
      });
    });

    return Array.from(map.values()).sort((a, b) =>
      (a.name || a.email || "").localeCompare(b.name || b.email || "", "fr"),
    );
  }, [projects, email]);

  return (
    <Wrapper>
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-base-300/70 bg-base-100/75 backdrop-blur p-5 sm:p-7 shadow-md">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-warning/10 blur-2xl"></div>
          <div className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl"></div>
          <div className="relative">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Collaborateurs</h1>
            <p className="text-base-content/60 text-sm sm:text-base mt-1">
              Liste des collaborateurs présents dans vos projets.
            </p>
          </div>
        </section>

        {collaborators.length > 0 ? (
          <>
            <div className="rounded-2xl border border-base-300/70 bg-base-100/80 backdrop-blur p-4 shadow-sm inline-flex items-center gap-2">
              <Users className="w-4 h-4 text-warning" />
              <span className="text-sm font-semibold">
                {collaborators.length} collaborateur{collaborators.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {collaborators.map((collaborator) => (
                <article
                  key={collaborator.email || collaborator.id}
                  className="rounded-2xl border border-base-300/70 bg-base-100/85 p-4 shadow-sm space-y-3"
                >
                  <div>
                    <p className="font-semibold text-base">{collaborator.name || "Collaborateur"}</p>
                    <p className="text-sm text-base-content/60 break-all">{collaborator.email || "-"}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wide text-base-content/50">Projets ({collaborator.projects.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {collaborator.projects.map((projectName) => (
                        <span key={`${collaborator.id}-${projectName}`} className="badge badge-outline badge-sm">
                          {projectName}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-base-300/70 bg-base-100/80 p-4 sm:p-6">
            <EmptyState
              imageSrc="/empty-project.png"
              imageAlt="Aucun collaborateur"
              message="Aucun collaborateur pour le moment."
            />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
