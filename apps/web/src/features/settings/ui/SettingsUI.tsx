"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Settings } from "lucide-react";
import { MotionPanelSwap, MotionTabIndicator } from "@/shared/motion";
import { SETTINGS_TABS } from "../constants/settings.constants";
import type { SettingsTabId } from "../types/settings.types";
import { SETTINGS_COMPONENTS } from "../utils/renderComponent";

const VALID_TABS = new Set<SettingsTabId>(["profile", "payments", "security"]);

function resolveTabParam(rawTab: string | null): SettingsTabId {
  if (rawTab && VALID_TABS.has(rawTab as SettingsTabId)) {
    return rawTab as SettingsTabId;
  }
  return "profile";
}

function SettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = resolveTabParam(searchParams.get("tab"));
  const ActiveComponent = SETTINGS_COMPONENTS[activeTab];

  const handleSelectTab = (tabId: SettingsTabId) => {
    router.replace(`/settings?tab=${tabId}`, { scroll: false });
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="text-left border-b border-neutral-border pb-5 space-y-1">
        <h1 className="text-2xl sm:text-3xl siklo-display text-foreground">
          Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-neutral-subtext">
          Manage your profile, payout channels, and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="flex gap-1 overflow-x-auto rounded-sm border border-sidebar-border bg-sidebar p-2 no-scrollbar lg:sticky lg:top-6 lg:col-span-3 lg:flex-col lg:gap-0.5 lg:overflow-visible">
          {SETTINGS_TABS.map((tab) => {
            const IconComponent = tab.icon || Settings;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`group relative flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-xs transition-colors duration-150 cursor-pointer sm:text-sm lg:w-full lg:gap-3 ${
                  isActive
                    ? "text-brand-accent-foreground font-semibold"
                    : "text-neutral-subtext hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-medium"
                }`}
              >
                {isActive && (
                  <MotionTabIndicator
                    layoutId="settings-tab-active"
                    className="pointer-events-none absolute inset-0 rounded-sm bg-brand-accent"
                  />
                )}
                <IconComponent
                  className={`relative z-10 w-4 h-4 shrink-0 transition-colors ${isActive ? "text-brand-accent-foreground" : "text-neutral-subtext group-hover:text-brand-accent"}`}
                />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <section className="min-w-0 siklo-surface min-h-[450px] p-5 sm:p-7 lg:col-span-9 lg:p-8">
          <MotionPanelSwap panelKey={activeTab}>
            {ActiveComponent ? <ActiveComponent /> : null}
          </MotionPanelSwap>
        </section>
      </div>
    </div>
  );
}

export default function SettingsUI() {
  return (
    <Suspense fallback={null}>
      <SettingsContent />
    </Suspense>
  );
}
