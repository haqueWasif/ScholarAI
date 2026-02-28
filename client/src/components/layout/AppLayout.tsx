import React from "react";
import { Sidebar } from "./Sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-muted/20">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-auto relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
        {/* Subtle gradient overlay to make background premium */}
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/98 to-muted/95 -z-10" />
        {children}
      </main>
    </div>
  );
}
