"use client";

import * as React from "react";

export type Language = "en" | "ha";

type TranslationKey =
  | "language.label"
  | "language.english"
  | "language.hausa"
  | "nav.home"
  | "nav.bills"
  | "nav.motions"
  | "nav.members"
  | "nav.committees"
  | "nav.hearings"
  | "nav.calendar"
  | "nav.documents"
  | "nav.analytics"
  | "chrome.search"
  | "chrome.notifications"
  | "chrome.signIn"
  | "chrome.accessibility"
  | "chrome.contact"
  | "brand.title"
  | "brand.subtitle"
  | "footer.tagline"
  | "footer.description"
  | "footer.explore"
  | "footer.transparency"
  | "footer.sittingCalendar"
  | "footer.hansardArchive"
  | "footer.openData"
  | "footer.foiRequests"
  | "footer.visitAssembly"
  | "footer.writeMember"
  | "footer.pressOffice"
  | "footer.copyright"
  | "footer.version";

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
};

const STORAGE_KEY = "legistrack_language";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "language.label": "Language",
    "language.english": "English",
    "language.hausa": "Hausa",
    "nav.home": "Home",
    "nav.bills": "Bills",
    "nav.motions": "Motions",
    "nav.members": "Members",
    "nav.committees": "Committees",
    "nav.hearings": "Hearings",
    "nav.calendar": "Calendar",
    "nav.documents": "Documents",
    "nav.analytics": "Analytics",
    "chrome.search": "Search",
    "chrome.notifications": "Notifications",
    "chrome.signIn": "Sign in",
    "chrome.accessibility": "Accessibility",
    "chrome.contact": "Contact",
    "brand.title": "Katsina LegisTrack",
    "brand.subtitle": "House of Assembly",
    "footer.tagline": "Track Bills. Follow Motions. Understand the Assembly.",
    "footer.description": "A public window into legislative activity in Katsina State - bills, motions, committees and the members who serve.",
    "footer.explore": "Explore",
    "footer.transparency": "Transparency",
    "footer.sittingCalendar": "Sitting calendar",
    "footer.hansardArchive": "Hansard archive",
    "footer.openData": "Open data & API",
    "footer.foiRequests": "FOI requests",
    "footer.visitAssembly": "Visit the Assembly",
    "footer.writeMember": "Write to a member",
    "footer.pressOffice": "Press office",
    "footer.copyright": "2026 Katsina State House of Assembly · Non-official demo interface",
    "footer.version": "Version 1.0 · Updated daily at 18:00 WAT"
  },
  ha: {
    "language.label": "Harshe",
    "language.english": "Turanci",
    "language.hausa": "Hausa",
    "nav.home": "Gida",
    "nav.bills": "Kudirin Doka",
    "nav.motions": "Kuduri",
    "nav.members": "Mambobi",
    "nav.committees": "Kwamitoci",
    "nav.hearings": "Jin Ra'ayin Jama'a",
    "nav.calendar": "Jadawali",
    "nav.documents": "Takardu",
    "nav.analytics": "Nazari",
    "chrome.search": "Bincike",
    "chrome.notifications": "Sanarwa",
    "chrome.signIn": "Shiga",
    "chrome.accessibility": "Saukin Amfani",
    "chrome.contact": "Tuntuba",
    "brand.title": "Katsina LegisTrack",
    "brand.subtitle": "Majalisar Dokokin Jiha",
    "footer.tagline": "Bibiya kudirin doka. Bi kuduri. Fahimci Majalisa.",
    "footer.description": "Taga ce ta jama'a zuwa ayyukan majalisar dokokin Jihar Katsina - kudirin doka, kuduri, kwamitoci da mambobin da ke wakilta.",
    "footer.explore": "Bincika",
    "footer.transparency": "Bayyananniyar Aiki",
    "footer.sittingCalendar": "Jadawalin zama",
    "footer.hansardArchive": "Taskar Hansard",
    "footer.openData": "Bayanan bude & API",
    "footer.foiRequests": "Neman bayanai",
    "footer.visitAssembly": "Ziyarci Majalisa",
    "footer.writeMember": "Rubuta wa memba",
    "footer.pressOffice": "Ofishin yada labarai",
    "footer.copyright": "2026 Majalisar Dokokin Jihar Katsina · Samfurin gwaji ba na hukuma ba",
    "footer.version": "Sigogi 1.0 · Ana sabuntawa kullum 18:00 WAT"
  }
};

const I18nContext = React.createContext<I18nContextValue | null>(null);

function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "ha";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("en");

  React.useEffect(() => {
    const storedLanguage = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(storedLanguage)) {
      setLanguageState(storedLanguage);
      document.documentElement.lang = storedLanguage;
    }
  }, []);

  const setLanguage = React.useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, []);

  const t = React.useCallback((key: TranslationKey) => {
    return translations[language][key] || translations.en[key] || key;
  }, [language]);

  const value = React.useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = React.useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return context;
}
