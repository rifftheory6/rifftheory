import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const PREFERENCES_STORAGE_KEYS = {
    theme: "riffTheoryTheme",
    bubbles: "riffTheoryThonicBaloesAtivos",
    tourSeen: "riffTheoryWelcomeTourSeen",
};

export const THEMES = [
    {
        id: "studio",
        label: "Studio claro",
        description: "Branco, azul principal e preto para uma leitura leve.",
        logo: "/brandkit/riff-logo-studio.webp",
        swatches: ["#FFFFFF", "#1749E8", "#202124"],
    },
    {
        id: "stage",
        label: "Stage escuro",
        description: "Preto principal, branco de alto contraste e azul elétrico.",
        logo: "/brandkit/riff-logo-stage.webp",
        swatches: ["#202124", "#1749E8", "#FFFFFF"],
    },
    {
        id: "electric",
        label: "Electric blue",
        description: "Azul elétrico em destaque com superfícies profundas.",
        logo: "/brandkit/riff-logo-electric.webp",
        swatches: ["#1749E8", "#202124", "#FFFFFF"],
    },
];

const DEFAULT_THEME = THEMES[0].id;
const PreferencesContext = createContext(null);

function readStorage(key, fallback) {
    if (typeof window === "undefined") return fallback;
    try {
        const value = window.localStorage.getItem(key);
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // A interface continua funcionando mesmo quando o navegador bloqueia o armazenamento.
    }
}

function dispatchPreferenceEvent(detail) {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("riff-preferences-changed", { detail }));
}

export function getThemeById(themeId) {
    return THEMES.find((theme) => theme.id === themeId) || THEMES[0];
}

export function PreferencesProvider({ children }) {
    const [themeId, setThemeIdState] = useState(() => {
        const stored = readStorage(PREFERENCES_STORAGE_KEYS.theme, DEFAULT_THEME);
        return getThemeById(stored).id;
    });
    const [bubblesEnabled, setBubblesEnabledState] = useState(() => (
        readStorage(PREFERENCES_STORAGE_KEYS.bubbles, "1") !== "0"
    ));
    const [tourSeen, setTourSeen] = useState(() => (
        readStorage(PREFERENCES_STORAGE_KEYS.tourSeen, "0") === "1"
    ));
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [tourOpen, setTourOpen] = useState(false);

    const theme = useMemo(() => getThemeById(themeId), [themeId]);

    useEffect(() => {
        document.documentElement.dataset.theme = themeId;
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeId === "studio" ? "#FFFFFF" : "#202124");
    }, [themeId]);

    useEffect(() => {
        if (!tourSeen) setTourOpen(true);
    }, [tourSeen]);

    const setTheme = useCallback((nextThemeId) => {
        const nextTheme = getThemeById(nextThemeId);
        setThemeIdState(nextTheme.id);
        writeStorage(PREFERENCES_STORAGE_KEYS.theme, nextTheme.id);
        dispatchPreferenceEvent({ themeId: nextTheme.id });
    }, []);

    const setBubblesEnabled = useCallback((enabled) => {
        const nextValue = Boolean(enabled);
        setBubblesEnabledState(nextValue);
        writeStorage(PREFERENCES_STORAGE_KEYS.bubbles, nextValue ? "1" : "0");
        dispatchPreferenceEvent({ bubblesEnabled: nextValue, baloesAtivos: nextValue });
        window.dispatchEvent(new CustomEvent("riff-thonic-bubble-settings", {
            detail: { baloesAtivos: nextValue },
        }));
    }, []);

    const finishTour = useCallback(() => {
        setTourSeen(true);
        setTourOpen(false);
        writeStorage(PREFERENCES_STORAGE_KEYS.tourSeen, "1");
    }, []);

    const reopenTour = useCallback(() => {
        setSettingsOpen(false);
        setTourOpen(true);
    }, []);

    const value = useMemo(() => ({
        theme,
        themeId,
        themes: THEMES,
        setTheme,
        bubblesEnabled,
        setBubblesEnabled,
        tourSeen,
        settingsOpen,
        setSettingsOpen,
        tourOpen,
        setTourOpen,
        finishTour,
        reopenTour,
    }), [
        theme,
        themeId,
        setTheme,
        bubblesEnabled,
        setBubblesEnabled,
        tourSeen,
        settingsOpen,
        tourOpen,
        finishTour,
        reopenTour,
    ]);

    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
    const context = useContext(PreferencesContext);
    if (!context) throw new Error("usePreferences deve ser usado dentro de PreferencesProvider.");
    return context;
}
