import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { cn } from "../lib/utils";
import type { AgentTool, VoiceAssistantSelectorOption, VoiceAssistantTheme } from "../types";
import VoiceAssistant from "./VoiceAssistant/VoiceAssistant";

export interface EventPageProps {
  eventName?: string;
  eventDate?: string;
  eventDateColor?: string;
  eventNameColor?: string;
  eventSubtitle?: string;
  eventLogo?: string;
  eventLogoAlt?: string;
  eventLogoHeightMobile?: string;
  eventLogoHeightDesktop?: string;
  backgroundVideo?: string;
  backgroundImageDesktop?: string;
  backgroundImageMobile?: string;
  backgroundColor?: string;
  customTheme?: VoiceAssistantTheme;
  agentId?: string;
  apiKey?: string;
  tools?: AgentTool[];
  voiceEnablement?: boolean;
  voiceAssistantLabel?: string;
  footerUrl?: string;
  footerPartnerLogo?: string;
  footerPartnerUrl?: string;
  showHamsaLogo?: boolean;
  disableDarkOverlay?: boolean;
  overlayIntensity?: "normal" | "light";
  logoVariant?: "light" | "dark";
  textColorVariant?: "white" | "black";
  apiEnv?: "dev" | "prod";
  agents?: VoiceAssistantSelectorOption[];
  introText?: string;
  introImage?: string;
  introImageAlt?: string;
  backTo?: string;
  backLabel?: string;
}

export default function EventPage({
  eventName,
  eventDate,
  eventDateColor,
  eventNameColor,
  eventSubtitle,
  eventLogo,
  eventLogoAlt,
  eventLogoHeightMobile,
  eventLogoHeightDesktop,
  backgroundVideo,
  backgroundImageDesktop,
  backgroundImageMobile,
  backgroundColor,
  customTheme,
  agentId,
  apiKey,
  tools,
  voiceEnablement = false,
  voiceAssistantLabel,
  footerUrl = "https://tryhamsa.com/",
  footerPartnerLogo,
  footerPartnerUrl,
  showHamsaLogo = true,
  disableDarkOverlay,
  overlayIntensity = "normal",
  logoVariant = "light",
  textColorVariant = "white",
  apiEnv = "prod",
  agents,
  introText,
  introImage,
  introImageAlt,
  backTo,
  backLabel = "Back"
}: Readonly<EventPageProps>) {
  const hamsaLogoSrc = logoVariant === "light"
    ? "/made-by-hamsa.svg"
    : "/made-by-hamsa-dark.svg";
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  }, []);

  const overlayClass = overlayIntensity === "light"
    ? "bg-black/20"
    : "bg-black/50";

  const renderFooter = (logoHeightClass: string) => {
    if (!showHamsaLogo) return null;

    if (footerPartnerLogo) {
      return (
        <div className="flex items-center gap-2">
          <img
            src="/made-with-love.svg"
            alt="Made with love by"
            className={`${logoHeightClass} w-auto`}
          />
          <a
            href={footerPartnerUrl ?? footerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-opacity hover:opacity-80"
          >
            <img
              src={footerPartnerLogo}
              alt="Artelco"
              className={`${logoHeightClass} w-auto`}
            />
          </a>
        </div>
      );
    }

    return (
      <a
        href={footerUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="transition-opacity hover:opacity-80"
      >
        <img
          src={hamsaLogoSrc}
          alt="Made With Love By Hamsa"
          className={`${logoHeightClass} w-auto`}
        />
      </a>
    );
  };

  const renderIntroBanner = () => {
    if (introImage) {
      return (
        <div className="mb-8 flex w-full justify-center lg:mb-10">
          <img
            src={introImage}
            alt={introImageAlt ?? introText ?? "ابدأ تجربتك مع مساعدك البنكي الذكي"}
            className="h-auto w-[78%] max-w-full object-contain sm:w-[75%] md:w-[72%]"
            draggable={false}
          />
        </div>
      );
    }

    if (!introText) return null;

    const goldColor = customTheme?.buttonTheme?.primaryColor ?? "#C9A227";

    return (
      <p
        dir="rtl"
        className="font-calibri mb-8 max-w-3xl text-right text-3xl font-medium leading-snug tracking-normal sm:text-4xl md:text-[2.75rem] lg:mb-10 lg:text-5xl xl:text-[3.25rem]"
        style={{ color: textColorVariant === "black" ? undefined : goldColor }}
      >
        {introText}
      </p>
    );
  };

  const renderAgentsSection = () => (
    <div className="w-fit max-w-full">
      {renderIntroBanner()}
      <VoiceAssistant
        theme={customTheme}
        agentId={agentId}
        apiKey={apiKey}
        label={voiceAssistantLabel}
        tools={tools}
        voiceEnablement={voiceEnablement}
        apiEnv={apiEnv}
        agents={agents}
      />
    </div>
  );

  return (
    <div
      className={cn("relative min-h-screen w-full overflow-x-hidden", {
        "bg-black": !backgroundColor
      })}
      style={{
        height: "100dvh",
        width: "100dvw",
        ...(backgroundColor ? { backgroundColor } : {})
      }}
    >
      {/* Background */}
      {backgroundVideo ? (
        <div className="absolute inset-0 z-0">
          {!disableDarkOverlay && (
            <div className={`absolute inset-0 z-10 ${overlayClass}`} />
          )}
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            autoPlay
            loop
            muted
            playsInline
            src={backgroundVideo}
          />
        </div>
      ) : (
        <>
          {backgroundImageDesktop && (
            <div className="absolute inset-0 z-0 hidden lg:block">
              {!disableDarkOverlay && (
                <div className={`absolute inset-0 z-10 ${overlayClass}`} />
              )}
              <img
                src={backgroundImageDesktop}
                alt="Desktop background"
                className="h-full w-full object-cover"
              />
            </div>
          )}
          {backgroundImageMobile && (
            <div className="absolute inset-0 z-0 block lg:hidden">
              {!disableDarkOverlay && (
                <div className={`absolute inset-0 z-10 ${overlayClass}`} />
              )}
              <img
                src={backgroundImageMobile}
                alt="Mobile background"
                className="h-full w-full object-cover"
              />
            </div>
          )}
          {!backgroundImageDesktop && !backgroundImageMobile && (
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-900 to-black" />
          )}
        </>
      )}

      {/* Content Container */}
      <div className="relative z-20 flex h-full flex-col">
        {backTo && (
          <motion.div
            className="absolute left-4 top-5 z-40 sm:left-6 sm:top-7 lg:left-8 lg:top-8"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to={backTo}
              aria-label={backLabel}
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-2 text-sm text-white/90 backdrop-blur-md transition-colors hover:border-[#C9A227]/60 hover:bg-black/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">{backLabel}</span>
            </Link>
          </motion.div>
        )}

        {/* Desktop Layout */}
        <div className="hidden h-full lg:flex lg:flex-col">
          {/* Logo - top center */}
          {eventLogo && (
            <div className="absolute left-1/2 top-8 z-30 -translate-x-1/2 lg:top-[50px]">
              <img
                src={eventLogo}
                alt={eventLogoAlt ?? "Jordan Islamic Bank Logo"}
                className="w-auto sm:h-12 md:h-14 lg:h-[52px]"
                style={{ height: eventLogoHeightDesktop ?? "52px" }}
              />
            </div>
          )}

          {/* Main Content */}
          <div className="flex flex-1">
            {/* Left Column - Title + Agents */}
            <div className="flex w-1/2 flex-col justify-center px-4 pt-16 sm:px-6 lg:px-8 lg:pt-28">
              {eventDate && (
                <p
                  className={cn(
                    "mb-8 text-[24px] xs:text-[34px] sm:text-[34px] md:text-[34px] lg:text-5xl xl:text-[3.25rem] !leading-[1.3]",
                    textColorVariant === "black" ? "text-black" : "text-white/90"
                  )}
                  style={eventDateColor ? { color: eventDateColor } : {}}
                >
                  {eventDate}
                </p>
              )}
              {eventName && (
                <h1
                  className={cn(
                    "mb-4 text-[40px] leading-none tracking-tight xs:text-[54px] sm:text-[54px] md:text-[54px] lg:text-7xl xl:text-[4.625rem]",
                    textColorVariant === "black" ? "text-black" : "text-white"
                  )}
                  style={eventNameColor ? { color: eventNameColor } : {}}
                >
                  {eventName}
                </h1>
              )}
              {eventSubtitle && (
                <p
                  className={cn(
                    "mb-8 text-[32px] !leading-[3.125rem] xs:text-[44px] sm:text-[44px] md:text-[44px] lg:text-4xl xl:text-[3.375rem]",
                    textColorVariant === "black" ? "text-black" : "text-white/80"
                  )}
                >
                  {eventSubtitle}
                </p>
              )}
              {renderAgentsSection()}
            </div>

            {/* Right Column - Background visible */}
            <div className="w-1/2" />
          </div>

          {/* Footer */}
          {renderFooter("h-6") && (
            <div className="absolute bottom-6 left-6 lg:bottom-8 lg:left-8">
              {renderFooter("h-6")}
            </div>
          )}
        </div>

        {/* Mobile Layout */}
        <div className="flex h-full flex-col lg:hidden">
          {/* Logo - top center */}
          {eventLogo && (
            <div className="absolute left-1/2 top-6 z-30 -translate-x-1/2 sm:top-8">
              <img
                src={eventLogo}
                alt={eventLogoAlt ?? "Jordan Islamic Bank Logo"}
                className="w-auto"
                style={{ height: eventLogoHeightMobile ?? "36px" }}
              />
            </div>
          )}

          {/* Main Content */}
          <div className="flex flex-1 flex-col justify-center px-4 pt-24 sm:px-6 sm:pt-28">
            {eventDate && (
              <p
                className={cn(
                  "mb-6 text-[20px] font-medium xs:text-[34px] sm:text-[34px] md:text-[34px] lg:text-3xl",
                  textColorVariant === "black" ? "text-black" : "text-white/90"
                )}
                style={eventDateColor ? { color: eventDateColor } : {}}
              >
                {eventDate}
              </p>
            )}
            {eventName && (
              <h1
                className={cn(
                  "mb-3 text-[32px] leading-tight tracking-tight xs:text-[54px] sm:text-[54px] md:text-[54px] lg:text-5xl",
                  textColorVariant === "black" ? "text-black" : "text-white"
                )}
                style={eventNameColor ? { color: eventNameColor } : {}}
              >
                {eventName}
              </h1>
            )}
            {eventSubtitle && (
              <p
                className={cn(
                  "mb-8 text-[28px] xs:text-[44px] sm:text-[44px] md:text-[44px] lg:text-2xl",
                  textColorVariant === "black" ? "text-black" : "text-white/80"
                )}
              >
                {eventSubtitle}
              </p>
            )}

            {renderAgentsSection()}
          </div>

          {/* Footer */}
          {renderFooter("h-5") && (
            <div className="p-4 pb-8 sm:p-6">
              {renderFooter("h-5")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
