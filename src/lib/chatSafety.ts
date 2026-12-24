// Detector simples de sinais de golpe nas mensagens do chat.
// Não bloqueia nada sozinho: marca a mensagem, avisa quem recebeu e cria um alerta para o admin olhar.

export const FLAGS = ["payment", "link", "contact"] as const;
export type SafetyFlag = (typeof FLAGS)[number];

export const FLAG_LABEL: Record<SafetyFlag, string> = {
  payment: "Payment outside Kiosk",
  link: "Suspicious link",
  contact: "Moving to WhatsApp / phone / email",
};

// Pedidos de pagamento adiantado ou por meios difíceis de recuperar (os golpes mais comuns em classificados).
const PAYMENT: RegExp[] = [
  /\b(bank|direct|internet|online)[\s-]?(transfer|deposit|payment)\b/i,
  /\b(pay|send|transfer|deposit)\b[^.!?\n]{0,30}\b(upfront|up front|in advance|first|before|deposit|now)\b/i,
  /\b(deposit|holding fee|courier fee|shipping fee|customs fee|insurance fee)\b/i,
  /\b(western union|moneygram|remitly|wise\.com|paypal (friends|f&f)|friends and family)\b/i,
  /\b(gift ?cards?|itunes|google play card|steam card|voucher codes?)\b/i,
  /\b(bitcoin|btc|crypto|usdt|tether|ethereum|binance)\b/i,
  /\b(account (number|no\.?)|acc(ount)? #|bsb|iban|swift)\b/i,
  /\b\d{2}[\s-]\d{4}[\s-]\d{7}[\s-]\d{2,3}\b/, // número de conta bancária NZ (00-0000-0000000-00)
  // Português / espanhol (público imigrante)
  /\b(pix|transfer[êe]ncia|dep[óo]sito|pagar antes|adiantad[oa])\b/i,
  /\b(transferencia bancaria|pago por adelantado)\b/i,
];

const SHORTENERS = /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|shorturl\.at|t\.me|wa\.me)\b/i;
const URL = /\b((https?:\/\/|www\.)\S+|[a-z0-9-]{2,}\.(com|net|org|io|co|xyz|top|site|online|shop|app|link|info|biz|ru|cn|me|ly)(\.[a-z]{2})?(\/\S*)?)\b/i;
const OUR_DOMAIN = /(^|\.)kiosk\.(co\.)?nz$|vercel\.app$/i;

const CONTACT: RegExp[] = [
  /\b(whats\s?app|watsapp|whatsap|wa\.me|telegram|signal app|wechat|weixin|viber|line app|messenger|zap\s?zap|zap)\b/i,
  /\b(text|call|ring|message|msg|txt|email|e-mail)\s+me\b/i,
  /\b(my|mi|meu)\s+(number|cell|mobile|phone|n[úu]mero|celular|whats)\b/i,
  /(\+?64[\s-]?|\b0)(2\d)[\s-]?\d{3}[\s-]?\d{3,5}\b/, // celular NZ
  /\+\d{1,3}[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}/, // telefone internacional
  /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i, // e-mail
];

function hasSuspiciousLink(text: string) {
  if (SHORTENERS.test(text)) return true;
  for (const m of text.matchAll(new RegExp(URL.source, "gi"))) {
    const host = m[0].replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].toLowerCase();
    if (host.includes("@")) continue; // e-mail, tratado em "contact"
    if (!OUR_DOMAIN.test(host)) return true;
  }
  return false;
}

/** Devolve os sinais encontrados na mensagem (vazio = normal). */
export function scanMessage(body: string): SafetyFlag[] {
  const text = body.normalize("NFKC");
  const flags: SafetyFlag[] = [];
  if (PAYMENT.some((r) => r.test(text))) flags.push("payment");
  // tira e-mails antes de procurar links, para "joao@gmail.com" não virar link
  if (hasSuspiciousLink(text.replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, " "))) flags.push("link");
  if (CONTACT.some((r) => r.test(text))) flags.push("contact");
  return flags;
}

export const CHAT_REPORT_REASONS = ["SCAM", "PAYMENT", "FAKE_ITEM", "HARASSMENT", "SPAM", "OTHER"] as const;
export type ChatReportReason = (typeof CHAT_REPORT_REASONS)[number];

export const CHAT_REASON_LABEL: Record<ChatReportReason, string> = {
  SCAM: "Scam or fraud",
  PAYMENT: "Asked to pay outside Kiosk or in advance",
  FAKE_ITEM: "Fake, stolen or prohibited item",
  HARASSMENT: "Threats, harassment or offensive messages",
  SPAM: "Spam",
  OTHER: "Something else",
};

export const chatReasonLabel = (r: string) => CHAT_REASON_LABEL[r as ChatReportReason] ?? r;
export const flagLabel = (f: string) => FLAG_LABEL[f as SafetyFlag] ?? f;
