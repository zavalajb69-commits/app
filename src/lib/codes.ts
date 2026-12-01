import { randomInt } from "crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I para dictarlo fácil

export function newTransferCode() {
  let s = "";
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export function newPayoutRef() {
  let s = "";
  for (let i = 0; i < 10; i++) s += randomInt(10);
  return s;
}
