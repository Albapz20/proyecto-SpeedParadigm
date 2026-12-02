"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const tabs = [
  { id: "board", label: "Tablero" },
  { id: "comments", label: "Comentarios" },
  { id: "notes", label: "Notas" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ProjectTabs({ board, comments, notes }: { board: ReactNode; comments: ReactNode; notes: ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabId>("board");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panels: Record<TabId, ReactNode> = { board, comments, notes };

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index + tabs.length - 1) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      const next = tabs[nextIndex];
      setActiveTab(next.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return <div className="mt-5">
    <div role="tablist" aria-label="Secciones del proyecto" className="flex gap-1 overflow-x-auto border-b border-zinc-700">
      {tabs.map((tab, index) => <button
        key={tab.id}
        ref={(element) => { tabRefs.current[index] = element; }}
        id={`tab-${tab.id}`}
        type="button"
        role="tab"
        aria-selected={activeTab === tab.id}
        aria-controls={`panel-${tab.id}`}
        tabIndex={activeTab === tab.id ? 0 : -1}
        onClick={() => setActiveTab(tab.id)}
        onKeyDown={(event) => handleKeyDown(event, index)}
        className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-300 ${activeTab === tab.id ? "border-blue-700 text-blue-800 dark:border-blue-300 dark:text-blue-200" : "border-transparent text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"}`}
      >{tab.label}</button>)}
    </div>
    {tabs.map((tab) => <section key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={activeTab !== tab.id} tabIndex={0} className="pt-4 focus-visible:outline-2 focus-visible:outline-blue-300">
      {panels[tab.id]}
    </section>)}
  </div>;
}
