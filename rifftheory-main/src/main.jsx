import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./assets/style.css";
import "./assets/catalogo.css";
import { PreferencesProvider } from "./preferences/PreferencesContext";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Elemento #root não encontrado no documento.");
}

ReactDOM.createRoot(rootElement).render(
    <PreferencesProvider>
        <App />
    </PreferencesProvider>
);
