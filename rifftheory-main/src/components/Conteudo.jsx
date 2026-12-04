import React from "react";
import Icone from "./Icone";
import AuthButton from "./AuthButton";
import { GOOGLE_LOGIN_UI_ENABLED } from "../auth/featureFlags";
import { THONIC_BALOES } from "./thonicBaloes";
import { BrandLogo, SettingsTrigger } from "./BrandLogo";
import { usePreferences } from "../preferences/PreferencesContext";

// Área principal: abas de ferramentas no topo, página atual e o botão
// flutuante que abre o assistente (chat).
export default function Conteudo({ page, setPage, pageData, sidebarCollapsed, onToggleSidebar }) {
    const abas = Object.entries(pageData).filter(([, item]) => item.aba);
    const { bubblesEnabled: baloesAtivos } = usePreferences();
    const [balaoAtual, setBalaoAtual] = React.useState(-1);
    const [balaoVisivel, setBalaoVisivel] = React.useState(false);
    const timerBalaoRef = React.useRef(null);

    React.useEffect(() => {
        window.clearTimeout(timerBalaoRef.current);
        setBalaoVisivel(false);
        if (page === "Chatbot" || !baloesAtivos) return undefined;

        const mostrarBalao = () => {
            setBalaoAtual((atual) => (atual + 1) % THONIC_BALOES.length);
            setBalaoVisivel(true);
            timerBalaoRef.current = window.setTimeout(() => setBalaoVisivel(false), 14000);
        };
        const intervalo = window.setInterval(mostrarBalao, 180000);
        return () => {
            window.clearInterval(intervalo);
            window.clearTimeout(timerBalaoRef.current);
        };
    }, [page, baloesAtivos]);

    return (
        <main className="conteudo">
            {sidebarCollapsed && (
                <button
                    className="sidebar-toggle sidebar-toggle-reopen"
                    type="button"
                    onClick={onToggleSidebar}
                    aria-label="Mostrar barra lateral"
                    title="Mostrar barra lateral"
                >
                    <span aria-hidden="true" />
                    <span aria-hidden="true" />
                    <span aria-hidden="true" />
                </button>
            )}
            <div className="auth-mobile">
                <BrandLogo compact />
                <div className="mobile-header-actions">
                    <SettingsTrigger compact />
                    {GOOGLE_LOGIN_UI_ENABLED && <AuthButton compact />}
                </div>
            </div>
            <nav className="abas" aria-label="Ferramentas">
                {abas.map(([chave, item]) => (
                    <button
                        key={chave}
                        className={`aba${page === chave ? " ativa" : ""}`}
                        onClick={() => setPage(chave)}
                    >
                        <Icone nome={item.aba} tamanho={20} />
                        {chave}
                    </button>
                ))}
            </nav>
            {pageData[page].page}
            {page !== "Chatbot" && (
                <div className="fab-chat-wrap">
                    <button
                        className={`fab-chat-callout${balaoVisivel ? " is-visible" : ""}`}
                        type="button"
                        onClick={() => setPage("Chatbot")}
                        aria-label={balaoAtual >= 0 ? THONIC_BALOES[balaoAtual].alt : "Abrir conversa com o Thonic"}
                        aria-hidden={!balaoVisivel}
                        tabIndex={balaoVisivel ? 0 : -1}
                    >
                        {balaoAtual >= 0 && <img src={THONIC_BALOES[balaoAtual].src} alt="" />}
                    </button>
                    <button
                        className="fab-chat"
                        type="button"
                        aria-label="Abrir assistente Thonic"
                        onClick={() => setPage("Chatbot")}
                    >
                        <img className="fab-chat-logo" src="/thonic-waveform-speaking.gif" alt="Thonic" width="60" height="60" />
                    </button>
                </div>
            )}
        </main>
    );
}
