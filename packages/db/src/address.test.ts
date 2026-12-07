import { describe, expect, it } from "vitest";
import { isValidEvmAddress, isValidTronAddress, tronHexToBase58, tronToHex, validateDepositAddress } from "./address";

describe("deposit address validation", () => {
  // USDT-TRC20 contract and the TRON foundation burn address are public, well-known valid addresses (not wallets we use).
  const VALID_TRON = ["TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", "T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb"];
  it("accepts valid TRON addresses and rejects a single wrong character (checksum)", () => {
    for (const a of VALID_TRON) {
      expect(isValidTronAddress(a)).toBe(true);
      const i = 10;
      const mutated = a.slice(0, i) + (a[i] === "A" ? "B" : "A") + a.slice(i + 1);
      expect(isValidTronAddress(mutated)).toBe(false);
    }
  });
  it("rejects malformed TRON input", () => {
    for (const a of ["", "T", "0x1234", "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6", "XR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", " TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t\n"]) expect(isValidTronAddress(a)).toBe(false);
  });
  it("EVM format", () => {
    expect(isValidEvmAddress("0x55d398326f99059fF775485246999027B3197955")).toBe(true);
    for (const a of ["0x55d398326f99059fF775485246999027B319795", "55d398326f99059fF775485246999027B3197955", "0xZZd398326f99059fF775485246999027B3197955"]) expect(isValidEvmAddress(a)).toBe(false);
  });
  it("matches by network standard and refuses unknown ones", () => {
    expect(validateDepositAddress("TRC-20", VALID_TRON[0]!)).toBe(true);
    expect(validateDepositAddress("BEP-20", VALID_TRON[0]!)).toBe(false);
    expect(validateDepositAddress("TRC-20", "0x55d398326f99059fF775485246999027B3197955")).toBe(false);
    expect(validateDepositAddress("SOLANA", "anything")).toBe(false);
  });
});

describe("TRON address <-> hex", () => {
  const B58 = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
  const HEX = "0xa614f803b6fd780986a42c78ec9c7f77e6ded13c";
  it("round-trips base58 <-> hex", () => {
    expect(tronToHex(B58)).toBe(HEX);
    expect(tronHexToBase58(`41${HEX.slice(2)}`)).toBe(B58);
    expect(tronHexToBase58(HEX)).toBe(B58);
    expect(tronHexToBase58(HEX.toUpperCase().replace("0X", "0x"))).toBe(B58);
    expect(tronHexToBase58(tronToHex("T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb"))).toBe("T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb");
  });
  it("throws on invalid input", () => {
    expect(() => tronToHex("TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6u")).toThrow();
    expect(() => tronToHex("0xa614f803b6fd780986a42c78ec9c7f77e6ded13c")).toThrow();
    expect(() => tronHexToBase58("0x1234")).toThrow();
    expect(() => tronHexToBase58("42a614f803b6fd780986a42c78ec9c7f77e6ded13c")).toThrow();
  });
});
