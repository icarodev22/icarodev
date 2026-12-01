// Ponto de entrada do HTML autônomo: os mesmos componentes do site Next.js,
// renderizados no cliente, com imagens e fontes embutidas.
import "@/lib/fonts";
import "@/app/globals.css";
import { createRoot } from "react-dom/client";
import Site from "@/components/Site";

createRoot(document.getElementById("root")!).render(<Site />);
