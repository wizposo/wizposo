import { ogPage } from "../lib/app.js";
// Tautan Kalkulator Zakat dengan pratinjau gambar (WhatsApp/Facebook)
export const onRequestGet = ({ request, env }) => ogPage(request, env);
