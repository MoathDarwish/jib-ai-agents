import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

type SkipIntroButtonProps = {
  onClick: () => void;
};

export default function SkipIntroButton({ onClick }: SkipIntroButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.7, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="group absolute bottom-5 right-5 z-50 overflow-hidden rounded-full border border-[#C9A227]/70 bg-[#C9A227]/15 px-4 py-2.5 text-sm font-medium tracking-wide text-white shadow-[0_0_24px_rgba(201,162,39,0.28)] backdrop-blur-md sm:bottom-8 sm:right-8 sm:px-5 sm:py-3 sm:text-base"
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full bg-[#C9A227]/25"
        animate={{ opacity: [0.35, 0.75, 0.35], scale: [1, 1.04, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent"
        animate={{ x: ["-20%", "280%"] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.1 }}
      />
      <span className="relative z-10 flex items-center gap-2">
        Skip Intro
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </motion.button>
  );
}
