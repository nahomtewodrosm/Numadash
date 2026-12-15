"use client";

import { useEffect, useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const INSTALL_DISMISSED_KEY = "hif-install-prompt-dismissed-v1";

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(INSTALL_DISMISSED_KEY) === "true") return;

    const handleBeforeInstall = (value: Event) => {
      value.preventDefault();
      setEvent(value as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  if (!visible || !event) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-[75] mx-auto flex max-w-sm items-center justify-between gap-3 border border-acid/40 bg-surface px-4 py-3 shadow-panel">
      <p className="text-xs text-ink-soft">Install Habesha Iron for faster access.</p>
      <button
        type="button"
        className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-ink"
        aria-label="Dismiss install prompt"
        onClick={() => {
          window.localStorage.setItem(INSTALL_DISMISSED_KEY, "true");
          setVisible(false);
          setEvent(null);
        }}
      >
        <CloseIcon className="size-4" />
      </button>
      <button
        type="button"
        className="btn-acid h-9 shrink-0 px-3"
        onClick={async () => {
          await event.prompt();
          await event.userChoice;
          window.localStorage.setItem(INSTALL_DISMISSED_KEY, "true");
          setVisible(false);
          setEvent(null);
        }}
      >
        Install
      </button>
    </div>
  );
}
