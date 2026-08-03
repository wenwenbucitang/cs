import { createContext, useContext } from "react";

export type Lang = "en" | "zh";

export interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

export const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => undefined,
  t: (key: string) => key,
});

export function useI18n() {
  return useContext(I18nContext);
}
