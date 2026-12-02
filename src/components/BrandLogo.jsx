import Icone from "./Icone";
import { usePreferences } from "../preferences/PreferencesContext";

export function BrandLogo({ compact = false }) {
    const { theme } = usePreferences();

    if (compact) {
        return (
            <span className="mobile-brand">
                <span className="mobile-brand-mark">
                    <img
                        src={theme.logo}
                        alt={`Logo Riff Theory — ${theme.label}`}
                        width="32"
                        height="32"
                        decoding="async"
                    />
                </span>
                <strong aria-hidden="true">riff<span>theory</span></strong>
            </span>
        );
    }

    return (
        <>
            <span className="brand-mark">
                <img
                    src={theme.logo}
                    alt={`Logo Riff Theory — ${theme.label}`}
                    width="56"
                    height="56"
                    decoding="async"
                />
            </span>
            <span className="brand-copy" aria-hidden="true">
                <strong>riff<span>theory</span></strong>
                <small>STUDIO DE GUITARRA</small>
            </span>
        </>
    );
}

export function SettingsTrigger({ compact = false }) {
    const { setSettingsOpen } = usePreferences();

    return (
        <button
            className={`settings-trigger${compact ? " settings-trigger-compact" : ""}`}
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-haspopup="dialog"
            aria-label="Abrir configurações"
            title="Configurações"
        >
            <Icone nome="configuracoes" tamanho={compact ? 20 : 18} />
            {!compact && <span>Configurações</span>}
        </button>
    );
}
