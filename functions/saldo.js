import { ogPage } from "../lib/app.js";
// Tautan Sedekah Terjadwal dengan pratinjau gambar (WhatsApp/Facebook)
export const onRequestGet = ({ request, env }) => ogPage(request, env);
