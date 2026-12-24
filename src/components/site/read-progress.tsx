"use client";
import { motion, useScroll } from "framer-motion";
export function ReadProgress() { const { scrollYProgress } = useScroll(); return <motion.div aria-hidden className="fixed inset-x-0 top-[66px] z-40 h-[3px] origin-left bg-signal" style={{ scaleX: scrollYProgress }} />; }
