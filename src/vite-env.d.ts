/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RESUME?: string;
  readonly VITE_LISTENBRAINZ_USER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
