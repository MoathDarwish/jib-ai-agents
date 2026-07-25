import "./BarVisualizer.css";

import type { AgentState as LiveKitAgentState } from "@livekit/components-react";
import { BarVisualizer as LiveKitBarVisualizer } from "@livekit/components-react";
import React from "react";

import type { AgentState, TrackReference } from "./hooks/useVoiceAgent";

/**
 * @beta
 */
export type BarVisualizerOptions = {
  /** in percentage */
  maxHeight?: number;
  /** in percentage */
  minHeight?: number;
};

/**
 * @beta
 */
export interface ThemedBarVisualizerProps extends React.HTMLProps<HTMLDivElement> {
  /** If set, the visualizer will transition between different voice assistant states */
  state?: AgentState;
  /** Number of bars that show up in the visualizer */
  barCount?: number;
  trackRef?: TrackReference;
  options?: BarVisualizerOptions;
  /** The template component to be used in the visualizer. */
  children?: React.ReactNode;
  /** Custom theme variables to override default styles */
  theme?: React.CSSProperties;
}

/**
 * Themed wrapper around LiveKit's BarVisualizer component.
 * Provides custom theming support via CSS variables while using LiveKit's maintained implementation.
 *
 * @example
 * ```tsx
 * function SimpleVoiceAssistant() {
 *   const { state, audioTrackRef } = useVoiceAgent();
 *   return (
 *    <ThemedBarVisualizer
 *      state={state}
 *      trackRef={audioTrackRef}
 *      theme={{
 *          '--lk-va-bar-bg': '#ff0000',
 *          '--lk-va-highlight-bg': '#00ff00',
 *          '--lk-va-background': '#000000',
 *      }}
 *    />
 *   );
 * }
 * ```
 */
/**
 * Maps our custom AgentState to LiveKit's AgentState
 */
const mapStateToLiveKit = (state?: AgentState): LiveKitAgentState | undefined => {
  if (!state) return undefined;

  const stateMap: Record<AgentState, LiveKitAgentState> = {
    idle: "initializing",
    loading: "connecting",
    listening: "listening",
    speaking: "speaking"
  };

  return stateMap[state];
};

export const ThemedBarVisualizer = React.forwardRef<HTMLDivElement, ThemedBarVisualizerProps>(
  function ThemedBarVisualizer(
    { state, options, barCount = 5, trackRef, children, theme, style, className, ...rest },
    ref
  ) {
    const mappedState = mapStateToLiveKit(state);

    // Merge custom theme with existing styles
    const combinedStyle: React.CSSProperties = {
      ...theme,
      ...style
    };

    // Combine classNames
    const combinedClassName = className ? `agent-visualizer ${className}` : "agent-visualizer";

    return (
      <LiveKitBarVisualizer
        ref={ref}
        state={mappedState}
        barCount={barCount}
        trackRef={trackRef}
        options={options}
        style={combinedStyle}
        className={combinedClassName}
        {...rest}
      >
        {children}
      </LiveKitBarVisualizer>
    );
  }
);
