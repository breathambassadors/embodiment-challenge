// Os textos de interface dos apps do kit, no idioma do funil (American English).
// Nunca o idioma da conversa: botão em outro idioma faz o navegador oferecer "traduzir" e quebra a imersão.

export type Idioma = "en"

export const IDIOMA: Idioma = "en"

const TEXTOS = {
  en: {
    a11yVolver: "Back",
    a11yCerrar: "Close",
    a11yReproducir: "Play",
    a11yPausa: "Pause",
    a11yAnterior: "Previous",
    a11ySiguiente: "Next",
    visto: "Seen",
    apps: { telefone: "Phone", mensagens: "Messages", calendario: "Calendar" },
    lanterna: "Flashlight",
    camera: "Camera",
    arquivo: (n: number) => `FILE ${n} · PENDING PRODUCTION`,
    arquivoAria: (n: number) => `File ${n}, pending production`,
    ativo: "Active now",
    digitando: "typing…",
    mensagemIg: "Message…",
    hoje: "Today",
    agora: "now",
    enviar: "Send",
    entregue: "Delivered",
    sonando: "mobile",
    aceptar: "Accept",
    rechazar: "Decline",
    deslizarResponder: "slide to answer",
    silencio: "mute",
    teclado: "keypad",
    altavoz: "speaker",
    agregar: "add call",
    video: "FaceTime",
    contactos: "contacts",
    colgar: "End",
    chamadaEncerrada: "Call Ended",
    lembrar: "Remind Me",
    mensagem: "Message",
    todoODia: "All day",
  },
}

export const T = TEXTOS[IDIOMA]
