import { ogPage } from "../lib/app.js";
// Tautan program Ramadan dengan pratinjau gambar (WhatsApp/Facebook)
export const onRequestGet = ({ request, env }) => ogPage(request, env);
