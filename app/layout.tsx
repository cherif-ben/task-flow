import type { Metadata } from "next";

import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import UserInitializer from "./components/UserInitializer";



export const metadata: Metadata = {
  title: "TaskFlow",
  description: "Plateforme de gestion de projets et de tâches",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="fr" data-theme="light">
        <body>
          <UserInitializer />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
