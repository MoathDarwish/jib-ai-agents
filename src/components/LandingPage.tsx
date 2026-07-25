import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import PremiumIntro from "./PremiumIntro";
import SkipIntroButton from "./SkipIntroButton";

const INTRO_SESSION_KEY = "jib-landing-intro-seen";
const AUTO_ADVANCE_MS = 45_000;

const LOGOS = [
  {
    src: "/artelco-landing.png",
    alt: "Artelco",
    centerClass: "h-12 sm:h-16 lg:h-[72px]",
    topClass: "h-8 sm:h-10 lg:h-12"
  },
  {
    src: "/final-logo.png",
    alt: "Jordan Islamic Bank",
    centerClass: "h-16 sm:h-[88px] lg:h-[104px]",
    topClass: "h-10 sm:h-12 lg:h-[68px]"
  },
  {
    src: "/hamsaa.png",
    alt: "Hamsa",
    centerClass: "h-12 sm:h-16 lg:h-[72px]",
    topClass: "h-8 sm:h-10 lg:h-12"
  }
] as const;

function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    // Ignore storage failures.
  }
}

export default function LandingPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const advancedRef = useRef(false);
  const [showIntro] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [logosAtTop, setLogosAtTop] = useState(!showIntro);
  const [logosReady, setLogosReady] = useState(!showIntro);
  const [isExiting, setIsExiting] = useState(false);

  const goToAgents = () => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    markIntroSeen();
    setIsExiting(true);
    window.setTimeout(() => {
      navigate("/agents");
    }, 480);
  };

  useEffect(() => {
    void videoRef.current?.play();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(goToAgents, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const id = window.setTimeout(() => setLogosReady(true), 120);
    return () => window.clearTimeout(id);
  }, [showIntro]);

  const handleIntroComplete = () => {
    markIntroSeen();
  };

  return (
    <motion.div
      className="relative overflow-hidden bg-black"
      style={{ height: "100dvh", width: "100dvw" }}
      animate={
        isExiting
          ? { opacity: 0, scale: 1.03, filter: "blur(10px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" }
      }
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-0 z-0">
        <motion.video
          ref={videoRef}
          className="h-full w-full object-cover brightness-[0.42]"
          autoPlay
          loop
          muted
          playsInline
          src="/landing-page.mp4"
          initial={showIntro ? { scale: 1.08, opacity: 0.55 } : false}
          animate={{ scale: logosAtTop ? 1 : 1.06, opacity: 1 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-black/45" />
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{
            background: logosAtTop
              ? "radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 72%)"
              : "radial-gradient(ellipse at center, rgba(201,162,39,0.10) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.7) 100%)"
          }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-[55] h-40 bg-gradient-to-b from-black/50 to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: logosAtTop ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      />

      <motion.div
        className="absolute left-0 right-0 z-[60] flex justify-center px-4"
        initial={false}
        animate={
          logosAtTop
            ? { top: 28, y: 0, scale: 1 }
            : { top: "50%", y: "-50%", scale: 1 }
        }
        transition={{
          type: "spring",
          stiffness: 68,
          damping: 16,
          mass: 0.9
        }}
      >
        <Link
          to="/agents"
          onClick={markIntroSeen}
          className="pointer-events-auto group relative flex flex-col items-center"
          aria-label="Enter agents experience"
        >
          <motion.div
            className="flex items-center justify-center gap-3 sm:gap-5 lg:gap-8"
            animate={
              !logosAtTop && logosReady
                ? { y: [0, -7, 0] }
                : { y: 0 }
            }
            transition={
              !logosAtTop && logosReady
                ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.45 }
            }
          >
            {LOGOS.map((logo, index) => (
              <motion.img
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                draggable={false}
                className={cn(
                  "w-auto object-contain drop-shadow-[0_8px_28px_rgba(0,0,0,0.45)]",
                  logosAtTop ? logo.topClass : logo.centerClass
                )}
                initial={
                  showIntro
                    ? { opacity: 0, y: 40, scale: 0.72, filter: "blur(10px)" }
                    : false
                }
                animate={
                  logosReady
                    ? {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: "blur(0px)"
                      }
                    : {
                        opacity: 0,
                        y: 40,
                        scale: 0.72,
                        filter: "blur(10px)"
                      }
                }
                transition={{
                  delay: showIntro ? 0.15 + index * 0.22 : 0,
                  duration: 0.85,
                  ease: [0.22, 1, 0.36, 1]
                }}
                whileHover={{ scale: 1.04, y: -2 }}
              />
            ))}
          </motion.div>

          <motion.div
            className="mt-3 h-px w-full max-w-[220px] origin-center bg-gradient-to-r from-transparent via-[#C9A227] to-transparent sm:mt-4 sm:max-w-[280px]"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              logosAtTop
                ? { scaleX: 1, opacity: 0.85 }
                : { scaleX: logosReady ? 0.55 : 0, opacity: logosReady ? 0.45 : 0 }
            }
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: logosAtTop ? 0.15 : 0.9 }}
          />
        </Link>
      </motion.div>

      {showIntro ? (
        <PremiumIntro
          onComplete={handleIntroComplete}
          onSkip={goToAgents}
          onTypingStart={() => setLogosAtTop(true)}
        />
      ) : (
        <SkipIntroButton onClick={goToAgents} />
      )}
    </motion.div>
  );
}
