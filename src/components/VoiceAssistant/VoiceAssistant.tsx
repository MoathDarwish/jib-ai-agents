import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";

import { cn } from "../../lib/utils";
import type { AgentTool, VoiceAssistantSelectorOption, VoiceAssistantTheme } from "../../types";
import { FollowerPointerRoot } from "../ui/FollowerPointer";
import useVoiceAgent from "./hooks/useVoiceAgent";
import StartCallButton from "./StartCallButton";
import { ThemedBarVisualizer } from "./ThemedBarVisualizer";

const ANIMATION_VARIANTS = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
  transition: { duration: 0.5 }
};

interface VoiceAssistantProps {
  theme?: VoiceAssistantTheme;
  agentId?: string;
  apiKey?: string;
  label?: string;
  tools?: AgentTool[];
  voiceEnablement?: boolean;
  apiEnv?: "dev" | "prod";
  agents?: VoiceAssistantSelectorOption[];
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  theme,
  agentId,
  apiKey,
  label = "CLICK TO TALK",
  tools,
  voiceEnablement = false,
  apiEnv,
  agents
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredAgentLabel, setHoveredAgentLabel] = useState<string | null>(null);
  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  const { agentState, startCall, endCall, isCallActive, audioTrackRef } = useVoiceAgent({
    agentId,
    apiKey,
    tools,
    voiceEnablement,
    apiEnv
  });

  const handleStartCall = useCallback(() => {
    startCall();
  }, [startCall]);

  const handleAgentSelect = useCallback(
    (selectedAgentId: string) => {
      startCall(selectedAgentId);
    },
    [startCall]
  );

  const handleEndCall = useCallback(() => {
    endCall();
  }, [endCall]);

  const renderCallContainer = () => {
    const common = {
      className: "relative flex h-full cursor-none flex-col items-center justify-center focus:outline-none",
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onClick: agents?.length ? undefined : isCallActive ? handleEndCall : handleStartCall,
      role: agents?.length && !isCallActive ? undefined : ("button" as const),
      tabIndex: agents?.length && !isCallActive ? undefined : 0,
      onKeyDown: agents?.length && !isCallActive
        ? undefined
        : (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              isCallActive ? handleEndCall() : handleStartCall();
            }
          }
    };

    return (
      <div {...common}>
        <AnimatePresence mode="wait">
          {isCallActive ? (
            <motion.div
              key="bar-visualizer"
              {...ANIMATION_VARIANTS}
              layout
              className="flex h-[260px] w-full cursor-none flex-col items-center space-y-4 md:h-[300px]"
              onClick={handleEndCall}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleEndCall();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <ThemedBarVisualizer
                state={agentState}
                trackRef={audioTrackRef}
                barCount={5}
                theme={theme?.barVisualizerTheme}
              />
            </motion.div>
          ) : (
            <motion.div
              key="start-call"
              {...ANIMATION_VARIANTS}
              layout
              className="flex min-h-[320px] flex-col items-start justify-center md:min-h-[380px]"
            >
              <StartCallButton
                onClick={handleStartCall}
                onAgentSelect={handleAgentSelect}
                onAgentHover={setHoveredAgentLabel}
                isHovered={isHovered}
                theme={theme?.buttonTheme}
                agents={agents}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className={cn("flex w-full flex-col", agents?.length ? "items-start" : "items-center")}>
      <FollowerPointerRoot
        title={
          isCallActive
            ? "CLICK TO END CALL"
            : hoveredAgentLabel ?? (agents?.length ? undefined : label)
        }
        className="h-full w-full"
        theme={theme}
        label={isCallActive ? "END CALL" : agents?.length ? "" : label}
        destructive={isCallActive}
      >
        {renderCallContainer()}
      </FollowerPointerRoot>
    </div>
  );
};

export default VoiceAssistant;
