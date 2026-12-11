"use client";

import { motion } from "framer-motion";
import { MotionPanelSwap, SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { usePaluwaganSimulator } from "../../hooks/usePaluwaganSimulator";
import SimulatorSetup from "./SimulatorSetup";
import SimulatorDashboard from "./SimulatorDashboard";

export default function PaluwaganSimulator() {
  const {
    config,
    state,
    updateConfig,
    startSimulation,
    nextRound,
    resetSimulation,
    goBackToSetup,
  } = usePaluwaganSimulator();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{ duration: 0.42, ease: SIKLO_EASE }}
      className="relative z-10 flex w-full flex-col gap-8 rounded-sm border border-neutral-border bg-card p-6 sm:p-10"
    >
      <div className="space-y-2 border-b border-neutral-border pb-6">
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl">
          Paluwagan Cycle Simulator
        </h2>
        <p className="max-w-xl text-sm font-normal leading-relaxed text-neutral-subtext sm:text-base">
          Configure a savings circle and simulate the round-by-round payment
          flows in real-time.
        </p>
      </div>

      <MotionPanelSwap panelKey={state.isActive ? "dashboard" : "setup"}>
        {!state.isActive ? (
          <SimulatorSetup
            config={config}
            onChange={updateConfig}
            onStart={startSimulation}
          />
        ) : (
          <SimulatorDashboard
            state={state}
            onNext={nextRound}
            onReset={resetSimulation}
            onBack={goBackToSetup}
          />
        )}
      </MotionPanelSwap>
    </motion.div>
  );
}
