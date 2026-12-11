"use client";

import { motion } from "framer-motion";
import { paluwaganTermsList } from "../constants/about.constants";
import TermCardItem from "./TermCardItem";

export default function PaluwaganTermsGuide() {
  return (
    <div className="flex w-full flex-col gap-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mx-auto flex max-w-3xl flex-col items-center gap-3.5 text-center"
      >
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
          Simple Words to Understand How It Works
        </h2>

        <p className="max-w-[56ch] text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base">
          Here is a simple explanation of the words we use so you always know
          how your savings group runs.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {paluwaganTermsList.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{
              duration: 0.4,
              delay: index * 0.06,
              ease: "easeOut",
            }}
            className="flex h-full"
          >
            <TermCardItem item={item} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
