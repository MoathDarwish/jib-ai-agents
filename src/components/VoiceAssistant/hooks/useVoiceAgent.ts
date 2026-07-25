import {
  HamsaVoiceAgent,
  type RemoteParticipant,
  type RemoteTrackPublication
} from "@hamsa-ai/voice-agents-sdk";
import type { Track } from "livekit-client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { AgentTool } from "../../../types";

export type AgentState = "loading" | "speaking" | "listening" | "idle";

export type TrackReference = {
  participant: RemoteParticipant;
  publication: RemoteTrackPublication;
  source: Track.Source;
};

export interface UseVoiceAgentProps {
  agentId?: string;
  tools?: AgentTool[];
  apiKey?: string;
  voiceEnablement?: boolean;
  apiEnv?: "dev" | "prod";
}

export interface VoiceAgentInterface {
  agentState: AgentState;
  startCall: (overrideAgentId?: string) => void;
  endCall: () => void;
  setAgentState: (state: AgentState) => void;
  isCallActive: boolean;
  isInitializing: boolean;
  error: string | undefined;
  remoteAudioStream?: MediaStream;
  audioTrackRef?: TrackReference;
}

const API_KEY = import.meta.env.VITE_HAMSA_API_KEY || "";
const AGENT_ID = import.meta.env.VITE_AGENT_ID || "";

// Singleton instance of the voice agent
let singletonAgent: HamsaVoiceAgent | null = null;
let singletonAgentOptions: { apiKey: string; apiEnv?: "dev" | "prod" } | null = null;

/**
 * Converts AgentTool to SDK Tool format
 */
const convertAgentToolsToSDKTools = (agentTools?: AgentTool[]) => {
  if (!agentTools) return;

  return agentTools.map((tool) => ({
    function_name: tool.function_name,
    description: tool.description,
    parameters: tool.parameters,
    required: tool.required,
    func_map: tool.func_map as unknown as Record<string, unknown>,
    fn: tool.fn
  }));
};

/**
 * Retrieves the singleton instance of HamsaVoiceAgent.
 */
const getAgentInstance = ({ apiKey, apiEnv }: { apiKey: string; apiEnv: "dev" | "prod" }): HamsaVoiceAgent => {
  if (
    !singletonAgent ||
    !singletonAgentOptions ||
    singletonAgentOptions.apiKey !== apiKey ||
    singletonAgentOptions.apiEnv !== apiEnv
  ) {
    const options =
      apiEnv === "prod"
        ? { debug: true }
        : {
            API_URL: "https://api-dev.tryhamsa.com",
            LIVEKIT_URL: "wss://rtc.tryhamsa.com",
            debug: true
          };
    singletonAgent = new HamsaVoiceAgent(apiKey, options);
    singletonAgentOptions = { apiKey, apiEnv };
  }
  return singletonAgent;
};

const useVoiceAgent = ({
  agentId,
  apiKey,
  tools,
  voiceEnablement = false,
  apiEnv = "prod"
}: UseVoiceAgentProps): VoiceAgentInterface => {
  const [agentState, setAgentState] = useState<AgentState>("idle");
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>();
  const [remoteAudioStream, setRemoteAudioStream] = useState<MediaStream | undefined>();
  const [audioTrackRef, setAudioTrackRef] = useState<TrackReference | undefined>();

  const callInProgressRef = useRef<boolean>(false);
  const localAudioStreamRef = useRef<MediaStream | null>(null);
  const eventListenersAttachedRef = useRef<boolean>(false);

  const agent = getAgentInstance({ apiKey: apiKey || API_KEY, apiEnv });

  const stopLocalAudioStream = () => {
    if (localAudioStreamRef.current) {
      for (const track of localAudioStreamRef.current.getTracks()) track.stop();
      localAudioStreamRef.current = null;
    }
  };

  const startCall = useCallback(async (overrideAgentId?: string) => {
    if (isCallActive || callInProgressRef.current) {
      console.warn("A call is already active or in the process of starting.");
      return;
    }

    callInProgressRef.current = true;

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localAudioStreamRef.current = micStream;
    } catch (error_) {
      console.error("Microphone access denied:", error_);
      toast.error("Please grant microphone access to start the call.");
      callInProgressRef.current = false;
      return;
    }

    try {
      setIsInitializing(true);
      setError(undefined);
      setAgentState("loading");
      setIsCallActive(true);

      await agent.start({
        agentId: overrideAgentId || agentId || AGENT_ID,
        voiceEnablement,
        tools: convertAgentToolsToSDKTools(tools),
        preferHeadphonesForIosDevices: true,
        connectionDelay: {
          android: 3000,
          ios: 500,
          default: 1000
        },
        disableWakeLock: false
      });

      console.log("Agent started successfully.");
    } catch (error_) {
      console.error("Failed to start agent:", error_);
      setError("Failed to start voice agent. Please try again.");
    } finally {
      setIsInitializing(false);
      callInProgressRef.current = false;
    }
  }, [isCallActive, agent, agentId, tools, voiceEnablement]);

  const endCall = useCallback(() => {
    if (!isCallActive) {
      console.warn("No active call to end.");
      return;
    }

    try {
      agent.end();
      setIsCallActive(false);
      setAgentState("idle");
      stopLocalAudioStream();
      console.log("Agent ended successfully.");
    } catch (error_) {
      console.error("Failed to end agent:", error_);
      setError("Failed to end voice agent. Please try again.");
    }
  }, [isCallActive, agent]);

  const handleAgentEvents = useCallback(() => {
    if (eventListenersAttachedRef.current) {
      return;
    }

    eventListenersAttachedRef.current = true;

    const onCallStarted = () => {
      console.log("Conversation has started!");
      setAgentState("loading");
    };

    const onCallEnded = () => {
      console.log("Conversation has ended!");
      setAgentState("idle");
      setIsCallActive(false);
      stopLocalAudioStream();
      setRemoteAudioStream(undefined);
      setAudioTrackRef(undefined);
    };

    const onCallPaused = () => {
      console.log("The conversation is paused.");
      setAgentState("idle");
    };

    const onCallResumed = () => {
      console.log("Conversation has resumed.");
      setAgentState("loading");
    };

    const onSpeaking = () => {
      console.log("The agent is speaking.");
      setAgentState("speaking");
    };

    const onListening = () => {
      console.log("The agent is listening.");
      setAgentState("listening");
    };

    const onTranscriptionReceived = (text: string) => {
      console.log("User speech transcription received:", text);
    };

    const onAnswerReceived = (text: string) => {
      console.log("Agent answer received:", text);
    };

    const onClosed = () => {
      console.log("Conversation was closed.");
      setAgentState("idle");
      setIsCallActive(false);
      stopLocalAudioStream();
      setRemoteAudioStream(undefined);
      setAudioTrackRef(undefined);
    };

    const onError = (e: Error) => {
      console.error("Error was received:", e);
      setError("An error occurred with the voice agent. Please try again.");
      setAgentState("idle");
      setIsCallActive(false);
      stopLocalAudioStream();
      setRemoteAudioStream(undefined);
      setAudioTrackRef(undefined);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onTrackSubscribed = (data: any) => {
      const { track, publication, participant } = data;
      if (
        track.kind === "audio" &&
        (publication.trackName === "roomio_audio" || publication.source === "microphone")
      ) {
        const mediaStream = track.mediaStream;
        setRemoteAudioStream(mediaStream);

        const trackReference = {
          participant,
          publication,
          source: track.source
        };
        setAudioTrackRef(trackReference);
      }
    };

    agent.on("callStarted", onCallStarted);
    agent.on("callEnded", onCallEnded);
    agent.on("callPaused", onCallPaused);
    agent.on("callResumed", onCallResumed);
    agent.on("speaking", onSpeaking);
    agent.on("listening", onListening);
    agent.on("transcriptionReceived", onTranscriptionReceived);
    agent.on("answerReceived", onAnswerReceived);
    agent.on("closed", onClosed);
    agent.on("error", onError);
    agent.on("trackSubscribed", onTrackSubscribed);

    return () => {
      agent.off("callStarted", onCallStarted);
      agent.off("callEnded", onCallEnded);
      agent.off("callPaused", onCallPaused);
      agent.off("callResumed", onCallResumed);
      agent.off("speaking", onSpeaking);
      agent.off("listening", onListening);
      agent.off("transcriptionReceived", onTranscriptionReceived);
      agent.off("answerReceived", onAnswerReceived);
      agent.off("closed", onClosed);
      agent.off("error", onError);
      agent.off("trackSubscribed", onTrackSubscribed);
      eventListenersAttachedRef.current = false;
    };
  }, [agent]);

  useEffect(() => {
    const cleanup = handleAgentEvents();

    return () => {
      cleanup?.();
      agent.end();
      stopLocalAudioStream();
    };
  }, [handleAgentEvents, agent]);

  return {
    agentState,
    startCall,
    endCall,
    isCallActive,
    isInitializing,
    error,
    setAgentState,
    remoteAudioStream,
    audioTrackRef
  };
};

export default useVoiceAgent;
