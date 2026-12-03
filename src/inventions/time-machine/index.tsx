"use client";

import { useState } from "react";
import { motion } from "motion/react";
import styles from "./styles.module.css";

export default function TimeMachineInvention() {
  const [year, setYear] = useState(2126);

  return (
    <section className={styles.experience}>
      <p className="eyebrow">Prototype interactif · Démonstration</p>
      <h2 className={styles.title}>Choisissez votre époque</h2>
      <p className="muted max-w-xl">
        Cette invention de démonstration montre comment une expérience interactive peut vivre dans son propre module.
      </p>
      <motion.div
        key={year}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={styles.year}
      >
        {year}
      </motion.div>
      <input
        aria-label="Année de destination"
        className={styles.slider}
        type="range"
        min="1800"
        max="2500"
        value={year}
        onChange={(event) => setYear(Number(event.target.value))}
      />
      <div className="flex justify-between text-xs text-slate-400"><span>1800</span><span>2500</span></div>
      <p className="mt-5 text-sm text-teal-200">Destination sélectionnée : {year}</p>
    </section>
  );
}
