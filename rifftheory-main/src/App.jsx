import { useCallback, useEffect, useState } from "react";

import RiffTheoryTuner from "./components/pages/RiffTheoryTuner";
import PaginaDeEscala from "./components/pages/PaginaDeEscala";
import Dashboard from "./components/pages/Dashboard";
import Metronomo from "./components/pages/Metronomo";
import Tablaturas from "./components/pages/Tablaturas";
import Pratica from "./components/pages/Pratica";
import ChatbotTab from "./components/ChatbotTab/ChatbotTab";
import NavbarAdapter from "./components/NavbarAdapter";
import { iniciarRastreioDeUso } from "./utils/usageStats";
import Home from "./components/pages/Home";
import { AuthProvider } from "./auth/AuthContext";
import AccessConsent from "./components/AccessConsent";
import AccessMonitor from "./components/pages/AccessMonitor";
import SubscriptionModal from "./components/SubscriptionModal";
import SettingsDrawer from "./components/SettingsDrawer";
import WelcomeTour from "./components/WelcomeTour";

const TOOL_PAGE_BY_SLUG = {
    acordes: "Dashboard",
    afinador: "Afinador",
    escalas: "Escalas",
    metronomo: "Metrônomo",
    tablaturas: "Tablaturas",
};

const TOOL_SLUG_BY_PAGE = Object.fromEntries(
    Object.entries(TOOL_PAGE_BY_SLUG).map(([slug, page]) => [page, slug])
);

export default function App() {
    const isAccessMonitorRoute = window.location.pathname.replace(/\/+$/, "") === "/admin/acessos";

    return (
        <AuthProvider>
            {isAccessMonitorRoute ? <AccessMonitor /> : <RiffTheoryApp />}
        </AuthProvider>
    );
}

function RiffTheoryApp() {
    const [page, setPage] = useState(() => {
        const requestedTool = new URLSearchParams(window.location.search).get("tool");
        return TOOL_PAGE_BY_SLUG[requestedTool] || "Início";
    });
    const [subscriptionOpen, setSubscriptionOpen] = useState(false);
    const [checkoutComplete, setCheckoutComplete] = useState(false);
    const openSubscription = useCallback(() => setSubscriptionOpen(true), []);
    const closeSubscription = useCallback(() => setSubscriptionOpen(false), []);

    useEffect(() => {
        const url = new URL(window.location.href);
        const subscriptionState = url.searchParams.get("subscription");
        if (subscriptionState === "success") {
            setCheckoutComplete(true);
            setSubscriptionOpen(true);
        } else if (["open", "manage"].includes(subscriptionState)) {
            setSubscriptionOpen(true);
        }
        if (subscriptionState) {
            url.searchParams.delete("subscription");
            window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
        }
    }, []);

    useEffect(() => {
        const url = new URL(window.location.href);
        const tool = TOOL_SLUG_BY_PAGE[page];
        if (tool) url.searchParams.set("tool", tool);
        else url.searchParams.delete("tool");
        window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }, [page]);

    useEffect(() => {
        const titles = {
            "Início": "Riff Theory | Acordes, escalas e teoria para violão e guitarra",
            "Dashboard": "Prática guiada de acordes | Riff Theory",
            "Escalas": "Escalas de guitarra e campo harmônico | Riff Theory",
            "Afinador": "Afinador de guitarra online | Riff Theory",
            "Metrônomo": "Metrônomo online de 20 a 400 BPM | Riff Theory",
            "Tablaturas": "Tablaturas de guitarra | Riff Theory",
            "Prática": "Prática de guitarra | Riff Theory",
            "Chatbot": "Thonic · Assistente de teoria musical | Riff Theory",
        };
        document.title = titles[page] || titles.Início;
    }, [page]);

    useEffect(() => {
        const pararRastreio = iniciarRastreioDeUso();
        return pararRastreio;
    }, []);

    const pageData = {
        "Início": { page: <Home setPage={setPage} onOpenSubscription={openSubscription} />, icone: "inicio", aba: "inicio" },
        "Dashboard": { page: <Dashboard setPage={setPage} />, icone: "lista", aba: "lista" },
        "Escalas": { page: <PaginaDeEscala setPage={setPage} />, icone: "escalas", aba: "escalas" },
        "Afinador": { page: <RiffTheoryTuner setPage={setPage} />, icone: "nota", aba: "nota" },
        "Metrônomo": { page: <Metronomo setPage={setPage} />, icone: "play", aba: "play" },
        "Tablaturas": { page: <Tablaturas />, icone: "tablaturas", aba: "tablaturas" },
        "Prática": { page: <Pratica />, icone: "pratica", aba: "pratica" },
        "Chatbot": { page: <ChatbotTab onOpenSubscription={openSubscription} /> },
    };

    return (
        <>
            <AccessConsent />
            <NavbarAdapter
                page={page}
                setPage={setPage}
                pageData={pageData}
                defaultPage="Início"
            />
            <SubscriptionModal
                open={subscriptionOpen}
                onClose={closeSubscription}
                checkoutComplete={checkoutComplete}
            />
            <SettingsDrawer />
            <WelcomeTour />
        </>
    );
}
