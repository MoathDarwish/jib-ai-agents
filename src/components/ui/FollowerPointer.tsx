import { cn } from "../../lib/utils";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import React, { useEffect, useState } from "react";

import ShineBorder from "./ShineBorder";

export const FollowerPointerRoot = ({
  children,
  className,
  title,
  label = "Try Hamsa Voice Agent",
  theme,
  destructive
}: {
  children: React.ReactNode;
  destructive: boolean;
  className?: string;
  title?: string | React.ReactNode;
  label?: string;
  theme?: { buttonTheme?: { primaryColor?: string } };
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { damping: 25, stiffness: 200 });
  const springY = useSpring(y, { damping: 25, stiffness: 200 });

  const ref = React.useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [isInside, setIsInside] = useState<boolean>(false);
  const [isOverPreventElement, setIsOverPreventElement] = useState<boolean>(false);

  useEffect(() => {
    if (ref.current) {
      setRect(ref.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (rect) {
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;
      x.set(e.clientX - rect.left + scrollX);
      y.set(e.clientY - rect.top + scrollY);
    }

    const isPreventElement = (e.target as HTMLElement).closest("[data-follow-pointer-prevent]");
    setIsOverPreventElement(!!isPreventElement);
  };

  const handleMouseLeave = () => {
    setIsInside(false);
    setIsOverPreventElement(false);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsInside(true);
    const isPreventElement = (e.target as HTMLElement).closest("[data-follow-pointer-prevent]");
    setIsOverPreventElement(!!isPreventElement);
  };

  const showDefaultPill = true;

  return (
    <div
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      style={{
        cursor: isOverPreventElement ? "auto" : "none"
      }}
      ref={ref}
      className={cn("relative", className)}
    >
      {children}

      <AnimatePresence mode="sync">
        {/* Default Pill */}
        {label ? (
        <motion.div
          key="default"
          className={cn("relative -top-12", !destructive && "animate-floating-animation")}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{
            opacity: !showDefaultPill || isInside ? 0 : 1,
            y: isInside ? 10 : 0,
            scale: 1
          }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <ShineBorder
            borderRadius={100}
            borderWidth={2}
            duration={6}
            className={cn(
              "mx-auto min-h-0 w-fit min-w-0 transform px-5 py-2 shadow-md transition-all hover:scale-105 hover:shadow-lg",
              destructive ? "bg-red-600" : "bg-black-950"
            )}
            color={
              destructive
                ? ["#FF0000"]
                : theme?.buttonTheme?.primaryColor
                  ? [theme?.buttonTheme?.primaryColor]
                  : ["#97DE00"]
            }
          >
            <span className="text-sm font-semibold text-white">{label}</span>
          </ShineBorder>
        </motion.div>
        ) : null}

        {/* Hovered Pointer + Pill */}
        {isInside && (
          <motion.div
            key="hovered"
            className="absolute z-50"
            style={{
              top: springY,
              left: springX,
              pointerEvents: "none"
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: isOverPreventElement ? 0 : 1,
              scale: isOverPreventElement ? 0.8 : 1
            }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            <motion.div>
              <motion.svg
                stroke="currentColor"
                fill="currentColor"
                strokeWidth="1"
                viewBox="0 0 16 16"
                className="h-6 w-6 -translate-x-[12px] -translate-y-[10px] -rotate-[70deg] transform stroke-black-950 text-black-950"
                height="1em"
                width="1em"
                xmlns="http://www.w3.org/2000/svg"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{
                  rotate: -70,
                  opacity: isOverPreventElement ? 0 : 1
                }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <path d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z"></path>
              </motion.svg>
              <ShineBorder
                borderRadius={100}
                borderWidth={2}
                duration={10}
                className={cn(
                  "mx-auto min-h-0 w-fit min-w-0 translate-x-[12px] translate-y-[1px] transform px-5 py-2",
                  destructive ? "bg-red-600" : "bg-black-950"
                )}
                color={
                  destructive
                    ? ["#FF0000"]
                    : theme?.buttonTheme?.primaryColor
                      ? [theme?.buttonTheme?.primaryColor]
                      : ["#97DE00"]
                }
              >
                <span className="whitespace-nowrap text-sm font-semibold text-white">
                  {title || label}
                </span>
              </ShineBorder>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
