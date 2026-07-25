import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import SkipIntroButton from "./SkipIntroButton";

type TextSegment = {
  text: string;
};

export interface PremiumIntroProps {
  onComplete: () => void;
  onSkip: () => void;
  onTypingStart?: () => void;
  className?: string;
}

const PARAGRAPHS: TextSegment[][] = [
  [
    {
      text: "Artelco, in collaboration with Hamsa, is proud to present an AI Voice Agent demo for JIB."
    }
  ],
  [
    {
      text: "The AI agent is connected to the JIB website as its knowledge base and can communicate naturally in Arabic using the Jordanian dialect, as well as in English."
    }
  ]
];

const CHAR_MS = 85;
const PAUSE_AFTER_FIRST_MS = 900;
const HOLD_AFTER_TYPING_MS = 1000;
const LOGO_HOLD_MS = 2400;

function flattenParagraphs(paragraphs: TextSegment[][]) {
  return paragraphs.map((segments) =>
    segments.reduce((sum, segment) => sum + segment.text.length, 0)
  );
}

function renderTypedParagraph(
  segments: TextSegment[],
  visibleCount: number,
  showCursor: boolean
) {
  let remaining = visibleCount;
  const nodes: ReactNode[] = [];

  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i];
    if (remaining <= 0) break;

    const take = Math.min(segment.text.length, remaining);
    const content = segment.text.slice(0, take);
    remaining -= take;

    nodes.push(
      <span key={i} className="text-white">
        {content}
      </span>
    );
  }

  if (showCursor) {
    nodes.push(
      <motion.span
        key="cursor"
        aria-hidden
        className="ml-[2px] inline-block h-[1.05em] w-[2px] translate-y-[0.12em] bg-white align-middle"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      />
    );
  }

  return nodes;
}

export default function PremiumIntro({
  onComplete,
  onSkip,
  onTypingStart,
  className
}: PremiumIntroProps) {
  const lengths = useMemo(() => flattenParagraphs(PARAGRAPHS), []);
  const totalChars = lengths[0] + lengths[1];

  const [visibleChars, setVisibleChars] = useState(0);
  const [phase, setPhase] = useState<"waiting" | "typing" | "done">("waiting");
  const [showPanel, setShowPanel] = useState(false);
  const completedRef = useRef(false);
  const typingStartedRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);
  const onCompleteRef = useRef(onComplete);
  const onTypingStartRef = useRef(onTypingStart);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onTypingStartRef.current = onTypingStart;
  }, [onTypingStart]);

  const clearTimers = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    onSkip();
  };

  useEffect(() => {
    let charIndex = 0;

    const schedule = (fn: () => void, delay: number) => {
      const id = window.setTimeout(fn, delay);
      timeoutsRef.current.push(id);
    };

    const finishTyping = () => {
      setPhase("done");
      onCompleteRef.current();
    };

    const typeNext = () => {
      if (completedRef.current) return;

      if (!typingStartedRef.current) {
        typingStartedRef.current = true;
        setPhase("typing");
        setShowPanel(true);
        onTypingStartRef.current?.();
      }

      charIndex += 1;
      setVisibleChars(charIndex);

      if (charIndex === lengths[0]) {
        schedule(typeNext, PAUSE_AFTER_FIRST_MS + CHAR_MS);
        return;
      }

      if (charIndex >= totalChars) {
        schedule(finishTyping, HOLD_AFTER_TYPING_MS);
        return;
      }

      schedule(typeNext, CHAR_MS);
    };

    schedule(typeNext, LOGO_HOLD_MS);

    return () => {
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const firstVisible = Math.min(visibleChars, lengths[0]);
  const secondVisible = Math.max(0, visibleChars - lengths[0]);
  const typingFirst = visibleChars < lengths[0];
  const typingSecond = visibleChars >= lengths[0] && visibleChars < totalChars;
  const showCursorOnFirst = phase === "waiting" || typingFirst;
  const showCursorOnSecond =
    typingSecond || (visibleChars >= totalChars && phase === "typing");

  return (
    <div
      className={[
        "absolute inset-0 z-50 flex items-center justify-center px-5 sm:px-10",
        className ?? ""
      ].join(" ")}
      role="dialog"
      aria-label="Introduction"
      aria-live="polite"
    >
      <AnimatePresence>
        {showPanel && (
          <motion.div
            className="relative mx-auto w-full max-w-5xl"
            initial={{ opacity: 0, y: 36, filter: "blur(8px)" }}
            animate={{
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              scale: phase === "done" ? 1 : 1
            }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[28px] bg-black/25 sm:-inset-x-10 sm:-inset-y-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7 }}
            />
            <motion.div
              className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[28px] border border-white/10 sm:-inset-x-10 sm:-inset-y-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.55, 0.35] }}
              transition={{ duration: 1.4, ease: "easeOut" }}
            />

            <div className="relative px-2 text-center sm:px-4">
              <motion.p
                className="font-calibri text-[clamp(1.45rem,3.4vw,2.35rem)] font-normal leading-relaxed tracking-[0.01em] text-white [text-shadow:0_2px_22px_rgba(0,0,0,0.65)]"
                animate={
                  phase === "done"
                    ? { opacity: 1, y: 0 }
                    : { opacity: 1 }
                }
              >
                {renderTypedParagraph(
                  PARAGRAPHS[0],
                  firstVisible,
                  showCursorOnFirst && visibleChars > 0
                )}
              </motion.p>

              <motion.div
                className="mx-auto my-6 h-px w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent sm:my-8"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={
                  secondVisible > 0
                    ? { scaleX: 1, opacity: 1 }
                    : { scaleX: 0, opacity: 0 }
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />

              <motion.p
                className="font-calibri text-[clamp(1.3rem,3vw,2.1rem)] font-normal leading-relaxed tracking-[0.01em] text-white [text-shadow:0_2px_22px_rgba(0,0,0,0.65)]"
                initial={false}
                animate={
                  secondVisible > 0
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0.35, y: 8 }
                }
                transition={{ duration: 0.45 }}
              >
                {secondVisible > 0 || showCursorOnSecond
                  ? renderTypedParagraph(
                      PARAGRAPHS[1],
                      secondVisible,
                      showCursorOnSecond
                    )
                  : null}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SkipIntroButton onClick={handleSkip} />
    </div>
  );
}
