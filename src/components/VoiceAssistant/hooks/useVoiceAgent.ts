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
const PROD_API_URL = "https://api.tryhamsa.com";
const DEV_API_URL = "https://api-dev.tryhamsa.com";
const MAX_START_ATTEMPTS = 3;

let singletonAgent: HamsaVoiceAgent | null = null;
let singletonAgentOptions: { apiKey: string; apiEnv?: "dev" | "prod" } | null = null;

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

const getApiUrl = (apiEnv: "dev" | "prod") =>
  apiEnv === "prod" ? PROD_API_URL : DEV_API_URL;

const getAgentInstance = ({
  apiKey,
  apiEnv
}: {
  apiKey: string;
  apiEnv: "dev" | "prod";
}): HamsaVoiceAgent => {
  if (
    !singletonAgent ||
    !singletonAgentOptions ||
    singletonAgentOptions.apiKey !== apiKey ||
    singletonAgentOptions.apiEnv !== apiEnv
  ) {
    const options =
      apiEnv === "prod"
        ? { API_URL: PROD_API_URL, debug: true }
        : {
            API_URL: DEV_API_URL,
            LIVEKIT_URL: "wss://rtc.tryhamsa.com",
            debug: true
          };
    singletonAgent = new HamsaVoiceAgent(apiKey, options);
    singletonAgentOptions = { apiKey, apiEnv };
  }
  return singletonAgent;
};

const decodeRoomNameFromToken = (token: string): string | null => {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized)) as {
      video?: { room?: string };
    };
    return payload.video?.room ?? null;
  } catch {
    return null;
  }
};

const forceCleanupRoom = async ({
  apiKey,
  apiEnv,
  roomName
}: {
  apiKey: string;
  apiEnv: "dev" | "prod";
  roomName: string;
}) => {
  const apiUrl = getApiUrl(apiEnv);
  const headers = {
    Authorization: `Token ${apiKey}`,
    "Content-Type": "application/json"
  };

  try {
    await fetch(`${apiUrl}/v1/voice-agents/conversation/${roomName}/terminate`, {
      method: "GET",
      headers: { Authorization: headers.Authorization }
    });
  } catch {
    // Best-effort cleanup.
  }

  try {
    await fetch(`${apiUrl}/v1/voice-agents/room/destroy`, {
      method: "DELETE",
      headers,
      body: JSON.stringify({ roomName })
    });
  } catch {
    // Best-effort cleanup.
  }
};

const ensureMicrophonePermission = async () => {
  const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  // Release immediately so the SDK can acquire the mic cleanly.
  for (const track of micStream.getTracks()) track.stop();
};

const isRetryableStartError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return (
    /failed to fetch|network|timeout|econnreset|temporarily/i.test(message) &&
    !/concurrency/i.test(message)
  );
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
  const isCallActiveRef = useRef<boolean>(false);
  const eventListenersAttachedRef = useRef<boolean>(false);
  const resolvedApiKey = apiKey || API_KEY;

  const agent = getAgentInstance({ apiKey: resolvedApiKey, apiEnv });

  const resetCallUi = useCallback(() => {
    isCallActiveRef.current = false;
    setIsCallActive(false);
    setIsInitializing(false);
    setAgentState("idle");
    setRemoteAudioStream(undefined);
    setAudioTrackRef(undefined);
    callInProgressRef.current = false;
  }, []);

  const endCall = useCallback(() => {
    try {
      agent.end();
    } catch (error_) {
      console.error("Failed to end agent:", error_);
    } finally {
      resetCallUi();
    }
  }, [agent, resetCallUi]);

  const startAgentWithRecovery = useCallback(
    async (selectedAgentId: string) => {
      const activeAgent = getAgentInstance({
        apiKey: resolvedApiKey,
        apiEnv
      });

      let capturedRoomName: string | null = null;
      let startError: Error | undefined;
      const originalFetch = window.fetch.bind(window);

      const onTransientError = (err: Error) => {
        startError = err;
      };

      window.fetch = async (...args: Parameters<typeof fetch>) => {
        const response = await originalFetch(...args);
        try {
          const requestUrl =
            typeof args[0] === "string"
              ? args[0]
              : args[0] instanceof URL
                ? args[0].toString()
                : args[0].url;

          if (requestUrl.includes("/participant-token") && response.ok) {
            const clone = response.clone();
            const json = (await clone.json()) as {
              data?: { liveKitAccessToken?: string };
            };
            const token = json.data?.liveKitAccessToken;
            if (token) {
              capturedRoomName = decodeRoomNameFromToken(token);
            }
          }
        } catch {
          // Ignore token parse failures.
        }
        return response;
      };

      activeAgent.on("error", onTransientError);

      try {
        await activeAgent.start({
          agentId: selectedAgentId,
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

        // SDK may emit "error" without rejecting when listeners exist.
        await new Promise((resolve) => window.setTimeout(resolve, 150));
        if (startError) {
          throw startError;
        }
      } catch (error_) {
        if (capturedRoomName) {
          await forceCleanupRoom({
            apiKey: resolvedApiKey,
            apiEnv,
            roomName: capturedRoomName
          });
        }
        try {
          activeAgent.end();
        } catch {
          // Ignore cleanup errors.
        }
        throw error_;
      } finally {
        activeAgent.off("error", onTransientError);
        window.fetch = originalFetch;
      }
    },
    [apiEnv, resolvedApiKey, tools, voiceEnablement]
  );

  const startCall = useCallback(
    async (overrideAgentId?: string) => {
      if (isCallActiveRef.current || callInProgressRef.current) {
        console.warn("A call is already active or in the process of starting.");
        return;
      }

      const selectedAgentId = overrideAgentId || agentId || AGENT_ID;
      if (!resolvedApiKey || !selectedAgentId) {
        toast.error("Missing API key or agent ID.");
        return;
      }

      callInProgressRef.current = true;
      setIsInitializing(true);
      setError(undefined);
      setAgentState("loading");

      try {
        await ensureMicrophonePermission();
      } catch (error_) {
        console.error("Microphone access denied:", error_);
        toast.error("Please grant microphone access to start the call.");
        resetCallUi();
        return;
      }

      let lastError: unknown;

      for (let attempt = 1; attempt <= MAX_START_ATTEMPTS; attempt += 1) {
        try {
          isCallActiveRef.current = true;
          setIsCallActive(true);

          await startAgentWithRecovery(selectedAgentId);
          console.log("Agent started successfully.");
          setIsInitializing(false);
          callInProgressRef.current = false;
          return;
        } catch (error_) {
          lastError = error_;
          console.error(`Failed to start agent (attempt ${attempt}):`, error_);
          isCallActiveRef.current = false;
          setIsCallActive(false);

          const message =
            error_ instanceof Error ? error_.message : "Failed to start voice agent.";

          if (/concurrency/i.test(message)) {
            toast.error(
              "Another call is still active. Please wait a moment, then try again."
            );
            break;
          }

          if (attempt < MAX_START_ATTEMPTS && isRetryableStartError(error_)) {
            toast.message(`Connection issue, retrying (${attempt}/${MAX_START_ATTEMPTS})...`);
            await new Promise((resolve) => window.setTimeout(resolve, 700 * attempt));
            continue;
          }

          break;
        }
      }

      const finalMessage =
        lastError instanceof Error
          ? lastError.message
          : "Failed to start voice agent. Please try again.";
      setError(finalMessage);
      toast.error(finalMessage);
      resetCallUi();
    },
    [agentId, resetCallUi, resolvedApiKey, startAgentWithRecovery]
  );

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
      resetCallUi();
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
      resetCallUi();
    };

    const onError = (e: Error) => {
      console.error("Error was received:", e);
      const message = e?.message || "An error occurred with the voice agent.";
      setError(message);
      if (/concurrency/i.test(message)) {
        toast.error(
          "Call limit reached. Please wait a moment for the previous call to finish, then try again."
        );
      } else if (!callInProgressRef.current) {
        // Avoid duplicate toasts while startCall handles in-progress failures.
        toast.error(message);
      }
      resetCallUi();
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
  }, [agent, resetCallUi]);

  useEffect(() => {
    const cleanup = handleAgentEvents();

    const handlePageExit = () => {
      if (isCallActiveRef.current) {
        try {
          agent.end();
        } catch {
          // Ignore unload cleanup failures.
        }
      }
    };

    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    return () => {
      cleanup?.();
      window.removeEventListener("pagehide", handlePageExit);
      window.removeEventListener("beforeunload", handlePageExit);
      if (isCallActiveRef.current) {
        try {
          agent.end();
        } catch {
          // Ignore unmount cleanup failures.
        }
      }
      resetCallUi();
    };
  }, [handleAgentEvents, agent, resetCallUi]);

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
