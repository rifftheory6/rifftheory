import { useEffect, useRef } from "react";
import Icone from "./Icone";
import { usePreferences } from "../preferences/PreferencesContext";

function manterFoco(event, container) {
    if (event.key !== "Tab" || !container) return;
    const elementos = Array.from(container.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    ));
    if (!elementos.length) return;
    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];
    if (event.shiftKey && document.activeElement === primeiro) {
        event.preventDefault();
        ultimo.focus();
    } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primeiro.focus();
    }
}

export default function SettingsDrawer() {
    const {
        themes,
        themeId,
        setTheme,
        bubblesEnabled,
        setBubblesEnabled,
        settingsOpen,
        setSettingsOpen,
        reopenTour,
    } = usePreferences();
    const drawerRef = useRef(null);
    const previousFocusRef = useRef(null);

    useEffect(() => {
        if (!settingsOpen) return undefined;
        previousFocusRef.current = document.activeElement;
        const frame = window.requestAnimationFrame(() => {
            drawerRef.current?.querySelector(".settings-close")?.focus();
        });
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                setSettingsOpen(false);
                return;
            }
            manterFoco(event, drawerRef.current);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            window.cancelAnimationFrame(frame);
            document.removeEventListener("keydown", onKeyDown);
            previousFocusRef.current?.focus?.();
        };
    }, [settingsOpen, setSettingsOpen]);

    if (!settingsOpen) return null;

    return (
        <div className="settings-layer" role="presentation">
            <button
                className="settings-backdrop"
                type="button"
                aria-label="Fechar configurações"
                onClick={() => setSettingsOpen(false)}
            />
            <aside
                ref={drawerRef}
                className="settings-drawer"
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-title"
            >
                <div className="settings-heading">
                    <div>
                        <span className="settings-eyebrow">Preferências do estúdio</span>
                        <h2 id="settings-title">Configurações</h2>
                    </div>
                    <button
                        className="settings-close"
                        type="button"
                        onClick={() => setSettingsOpen(false)}
                        aria-label="Fechar configurações"
                        title="Fechar"
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>

                <section className="settings-section" aria-labelledby="settings-thonic-title">
                    <div className="settings-section-title">
                        <div>
                            <h3 id="settings-thonic-title">Balões do Thonic</h3>
                            <p>Receba convites contextuais para explorar o estúdio.</p>
                        </div>
                        <label className="settings-switch">
                            <input
                                type="checkbox"
                                checked={bubblesEnabled}
                                onChange={(event) => setBubblesEnabled(event.target.checked)}
                            />
                            <span className="settings-switch-track" aria-hidden="true"><span /></span>
                            <span className="sr-only">Ativar balões do Thonic</span>
                        </label>
                    </div>
                    <span className="settings-status" aria-live="polite">
                        {bubblesEnabled ? "Balões ativados" : "Balões desativados em todo o site"}
                    </span>
                </section>

                <section className="settings-section" aria-labelledby="settings-theme-title">
                    <div className="settings-section-title settings-section-title-stack">
                        <div>
                            <h3 id="settings-theme-title">Tema de cor</h3>
                            <p>A escolha é aplicada na hora e fica salva neste navegador.</p>
                        </div>
                    </div>
                    <div className="theme-options" role="radiogroup" aria-label="Escolha um tema de cor">
                        {themes.map((theme) => (
                            <button
                                key={theme.id}
                                className={`theme-option${themeId === theme.id ? " is-selected" : ""}`}
                                type="button"
                                role="radio"
                                aria-checked={themeId === theme.id}
                                onClick={() => setTheme(theme.id)}
                            >
                                <span className="theme-option-preview" aria-hidden="true">
                                    <img src={theme.logo} alt="" width="42" height="42" />
                                    <span className="theme-swatches">
                                        {theme.swatches.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
                                    </span>
                                </span>
                                <span className="theme-option-copy">
                                    <strong>{theme.label}</strong>
                                    <span>{theme.description}</span>
                                </span>
                                <span className="theme-option-check" aria-hidden="true">
                                    <Icone nome="confirmar" tamanho={16} />
                                </span>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="settings-section settings-tour-section" aria-labelledby="settings-tour-title">
                    <div className="settings-section-title">
                        <div>
                            <h3 id="settings-tour-title">Tutorial de boas-vindas</h3>
                            <p>Veja novamente um resumo rápido das principais ferramentas.</p>
                        </div>
                    </div>
                    <button className="settings-tour-button" type="button" onClick={reopenTour}>
                        <Icone nome="info" tamanho={18} />
                        Rever tutorial
                    </button>
                </section>

                <p className="settings-footer">As preferências ficam somente no armazenamento local deste navegador.</p>
            </aside>
        </div>
    );
}
