import { motion } from "framer-motion";
import PayoutSchemeItem from "./PayoutSchemeItem";
import { PayoutSchemesGridProps } from "../types/howitworks.types";

export default function PayoutSchemesGrid({
  schemes,
}: PayoutSchemesGridProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="flex flex-col overflow-hidden rounded-sm border border-neutral-border bg-card lg:col-span-6"
    >
      <div className="border-b border-neutral-border px-6 py-5 sm:px-8">
        <h3 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
          Understanding Payout Schemes
        </h3>
      </div>

      <div className="flex flex-1 flex-col divide-y divide-neutral-border">
        {schemes.map((scheme) => (
          <PayoutSchemeItem
            key={scheme.id}
            title={scheme.title}
            badge={scheme.badge}
            desc={scheme.desc}
            icon={scheme.icon}
          />
        ))}
      </div>
    </motion.div>
  );
}
