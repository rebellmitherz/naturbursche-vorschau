// EINZIGE Konfigurationsstelle für den Echtbetrieb.
// Vorschau: intakeEndpoint bleibt leer. Es wird nichts gesendet.
// Echtbetrieb: hier die HTTPS-Adresse des Cloudflare-Workers eintragen,
// z. B. "https://anfragen.example.de/intake" (nur Beispielform, kein echter Endpunkt).
window.NATURBURSCHE_CONFIG = {
  intakeEndpoint: "",
  consentTextVersion: "vorschau-2026-12-17",
  source: "website"
};
