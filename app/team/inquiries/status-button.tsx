"use client";

import { useFormStatus } from "react-dom";
import styles from "./inquiries.module.css";

export function StatusButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={styles.action} disabled={pending} aria-busy={pending}>
      {pending ? busy : label}
    </button>
  );
}
