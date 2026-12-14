// Formas de entrega combinadas numa proposta (o Kiosk não entrega nem recebe pagamento).
export const HANDOVER = ["meetup", "pickup", "courier"] as const;
export type Handover = (typeof HANDOVER)[number];
