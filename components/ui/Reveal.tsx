"use client";

import { motion, useReducedMotion } from "framer-motion";
import { type ReactNode } from "react";

/**
 * A heading's words, in the DOM exactly once: the word-by-word rise animates the real text
 * (no hidden duplicate), so screen readers and page readers both get the phrase one time.
 */
export function Title({ text, italic, delay = 0.2 }: { text: string; italic?: string; delay?: number }) {
  return (
    <>
      <Words text={text} />
      {italic ? (
        <>
          {" "}
          <Words italic={italic} delay={delay} />
        </>
      ) : null}
    </>
  );
}

// Word-by-word rise of the real text (each word is in the DOM once). The parent is
// observed: the words start clipped by overflow-hidden, so observing them would never fire.
export function Words({ text, italic, className, delay = 0 }: { text?: string; italic?: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const words = [...(text ? text.split(" ") : []).map((w) => ({ w, em: false })), ...(italic ? italic.split(" ") : []).map((w) => ({ w, em: true }))];
  return (
    <motion.span className={className} initial={reduce ? "show" : "hidden"} whileInView="show" viewport={{ once: true, margin: "-8% 0px" }}>
      {words.map(({ w, em }, i) => (
        <span key={i}>
          <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ hidden: { y: "105%", opacity: 0 }, show: { y: 0, opacity: 1 } }}
              transition={{ duration: 0.75, delay: delay + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              {em ? <em>{w}</em> : w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </motion.span>
  );
}

export function Rise({ children, delay = 0, className, y = 22 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { y, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
