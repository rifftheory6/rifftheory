import { useEffect, useRef, useState } from "react";
import { usePreferences } from "../preferences/PreferencesContext";
import ThonicAvatar from "./ThonicAvatar";

const TOUR_STEPS = [
    {
        eyebrow: "01 · Comece sem cadastro",
        title: "Encontre o primeiro acorde no braço",
        text: "Teste uma trilha pronta ou pesquise um acorde. O braço interativo mostra onde colocar cada dedo, sem tirar você do fluxo.",
        action: "Abrir uma trilha",
        visual: "fretboard",
    },
    {
        eyebrow: "02 · Entenda o contexto",
        title: "Conecte acordes, escalas e teoria",
        text: "Explore uma escala, veja o campo harmônico relacionado e compare as formas diretamente no instrumento.",
        action: "Explorar escalas",
        visual: "scale",
    },
    {
        eyebrow: "03 · Pratique no seu ritmo",
        title: "Afine, marque o pulso e crie tabs",
        text: "Use o afinador, o metrônomo e o editor de tablaturas para transformar a consulta em uma sessão de prática.",
        action: "Conhecer as ferramentas",
        visual: "tools",
    },
    {
        eyebrow: "04 · Tire dúvidas com o Thonic",
        title: "Pergunte sobre teoria musical",
        text: "O assistente explica acordes, escalas, harmonia e técnica. O login só é necessário quando você quiser enviar uma pergunta.",
        action: "Conversar com o Thonic",
        visual: "thonic",
    },
];

function manterFoco(event, container) {
    if (event.key !== "Tab" || !container) return;
    const elementos = Array.from(container.querySelectorAll(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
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

function TourVisual({ type }) {
    if (type === "fretboard") {
        return (
            <div className="tour-visual tour-fretboard" aria-hidden="true">
                <div className="tour-fretboard-header"><span>C maior</span><b>01 / 04</b></div>
                <div className="tour-fretboard-lines">
                    {[0, 1, 2, 3, 4, 5].map((line) => <i key={line} />)}
                    <span className="tour-fret-note note-a" />
                    <span className="tour-fret-note note-b" />
                    <span className="tour-fret-note note-c" />
                </div>
                <small>Posição dos dedos no braço</small>
            </div>
        );
    }
    if (type === "scale") {
        return (
            <div className="tour-visual tour-scale" aria-hidden="true">
                <div className="tour-scale-head"><span>Campo harmônico</span><strong>C maior</strong></div>
                <div className="tour-scale-pills"><i>C</i><i>Dm</i><i>Em</i><i>F</i><i>G</i><i>Am</i></div>
                <div className="tour-scale-wave"><b /><b /><b /><b /><b /><b /><b /></div>
            </div>
        );
    }
    if (type === "tools") {
        return (
            <div className="tour-visual tour-tools" aria-hidden="true">
                <div><strong>Afinador</strong><span>+2 cents</span></div>
                <div><strong>Metrônomo</strong><span>80 BPM</span></div>
                <div><strong>Tablaturas</strong><span>crie e salve</span></div>
            </div>
        );
    }
    return (
        <div className="tour-visual tour-thonic" aria-hidden="true">
            <ThonicAvatar alt="" size={76} />
            <span className="tour-speech">Me conte seu riff!</span>
        </div>
    );
}

export default function WelcomeTour() {
    const { tourOpen, finishTour } = usePreferences();
    const [step, setStep] = useState(0);
    const dialogRef = useRef(null);
    const previousFocusRef = useRef(null);
    const current = TOUR_STEPS[step];

    useEffect(() => {
        if (!tourOpen) return undefined;
        previousFocusRef.current = document.activeElement;
        setStep(0);
        const frame = window.requestAnimationFrame(() => {
            dialogRef.current?.querySelector(".tour-skip")?.focus();
        });
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                finishTour();
                return;
            }
            manterFoco(event, dialogRef.current);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            window.cancelAnimationFrame(frame);
            document.removeEventListener("keydown", onKeyDown);
            previousFocusRef.current?.focus?.();
        };
    }, [tourOpen, finishTour]);

    if (!tourOpen) return null;

    const isLast = step === TOUR_STEPS.length - 1;
    const goBack = () => setStep((value) => Math.max(value - 1, 0));
    const goNext = () => {
        if (isLast) finishTour();
        else setStep((value) => Math.min(value + 1, TOUR_STEPS.length - 1));
    };

    return (
        <div className="tour-layer" role="presentation">
            <div className="tour-backdrop" />
            <section
                ref={dialogRef}
                className="welcome-tour"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tour-title"
                aria-describedby="tour-description"
            >
                <button className="tour-skip" type="button" onClick={finishTour}>Pular tutorial</button>
                <div className="tour-progress-row">
                    <span>Boas-vindas ao Riff Theory</span>
                    <strong>{step + 1} de {TOUR_STEPS.length}</strong>
                </div>
                <div className="tour-progress" role="progressbar" aria-valuemin="1" aria-valuemax={TOUR_STEPS.length} aria-valuenow={step + 1} aria-label={`Etapa ${step + 1} de ${TOUR_STEPS.length}`}>
                    {TOUR_STEPS.map((item, index) => <i className={index <= step ? "is-active" : ""} key={item.eyebrow} />)}
                </div>
                <div className="tour-grid">
                    <div className="tour-copy">
                        <span className="tour-eyebrow">{current.eyebrow}</span>
                        <h2 id="tour-title">{current.title}</h2>
                        <p id="tour-description">{current.text}</p>
                        <span className="tour-action-hint">{current.action}</span>
                    </div>
                    <TourVisual type={current.visual} />
                </div>
                <div className="tour-actions">
                    <button className="tour-back" type="button" onClick={goBack} disabled={step === 0}>Voltar</button>
                    <button className="tour-next" type="button" onClick={goNext}>{isLast ? "Concluir" : "Próximo"}</button>
                </div>
            </section>
        </div>
    );
}
