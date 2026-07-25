import { AnimatePresence, motion } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import EventPage from "./components/EventPage";
import LandingPage from "./components/LandingPage";
import type { VoiceAssistantTheme } from "./types";

const HAMSA_API_KEY = "c0fb3019-9dce-4a54-b0f5-69bc79fc9751";

const jibTheme: VoiceAssistantTheme = {
  buttonTheme: {
    primaryColor: "#C9A227",
    secondaryColor: "#E8C547",
    shadowColor: "rgba(201,162,39,0.5)",
    shadowRotateAnimationFromColor: "rgba(201,162,39,0.7)",
    shadowRotateAnimationToColor: "rgba(201,162,39,0.3)",
    gradientStop: 60,
    circleColors: {
      outer: "#C9A22730",
      inner: "#C9A22770"
    },
    gradientBorder: {
      from: "#C9A227",
      via: "#1a1a1a",
      to: "#8B6914"
    }
  },
  barVisualizerTheme: {
    "--lk-va-bar-bg": "#C9A227",
    "--lk-va-highlight-bg": "#E8C547",
    "--lk-drop-shadow": "#C9A227"
  }
};

const jibAgents = [
  {
    label: "Zaid",
    agentId: "43251f7c-0cc6-4a4d-9a55-6f61c5a225dc",
    image: "/zaid.png"
  },
  {
    label: "Heba",
    agentId: "219733dc-9912-443c-a03f-efaef91914ae",
    image: "/heba.png"
  }
];

function AgentsPage() {
  return (
    <EventPage
      eventLogo="/final-logo.png"
      eventLogoAlt="Jordan Islamic Bank"
      eventLogoHeightDesktop="72px"
      eventLogoHeightMobile="48px"
      backgroundImageDesktop="/bg.png"
      backgroundImageMobile="/bg.png"
      customTheme={jibTheme}
      agentId={jibAgents[0].agentId}
      apiKey={import.meta.env.VITE_HAMSA_API_KEY || HAMSA_API_KEY}
      voiceEnablement={true}
      showHamsaLogo={true}
      footerPartnerLogo="/artelco.png"
      footerPartnerUrl="https://artelco.com.jo/"
      logoVariant="light"
      apiEnv="prod"
      overlayIntensity="light"
      introImage="/intro-text.png?v=3"
      introImageAlt="ابدأ تجربتك مع مساعدك البنكي الذكي"
      agents={jibAgents}
      backTo="/"
      backLabel="Back"
    />
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="h-full w-full"
        initial={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 0.985, filter: "blur(8px)" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/agents" element={<AgentsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
