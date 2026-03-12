/**
 * ARC-2 transaction note field helpers.
 * Spec: https://dev.algorand.co/arc-standards/arc-0002/
 *
 * Format: <dapp-name>:<format-char><data>
 *   format-char: "j" = JSON, "u" = UTF-8, "b" = bytes, "m" = MsgPack
 */

export type Arc2Format = "j" | "u" | "b" | "m";

export interface Arc2Note {
  dappName: string;
  format: Arc2Format;
  data: string;
}

const FORMAT_CHARS = new Set<string>(["j", "u", "b", "m"]);

export function encodeArc2Note(dappName: string, format: Arc2Format, data: unknown): string {
  const payload = format === "j" ? JSON.stringify(data) : String(data);
  return `${dappName}:${format}${payload}`;
}

export function parseArc2Note(note: string): Arc2Note | null {
  const colonIdx = note.indexOf(":");
  if (colonIdx < 1 || colonIdx >= note.length - 1) return null;

  const dappName = note.slice(0, colonIdx);
  const formatChar = note[colonIdx + 1];
  if (!FORMAT_CHARS.has(formatChar)) return null;

  return {
    dappName,
    format: formatChar as Arc2Format,
    data: note.slice(colonIdx + 2),
  };
}
