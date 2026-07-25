/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HAMSA_API_KEY: string;
  readonly VITE_AGENT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
