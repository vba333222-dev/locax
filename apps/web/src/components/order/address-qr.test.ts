import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AddressQr } from "./AddressQr";

describe("AddressQr", () => {
  it("renders a labelled SVG QR code for the deposit address", () => {
    const html = renderToStaticMarkup(createElement(AddressQr, { value: "TXyz1234567890abcdefghijklmnopqrst", label: "QR code of the deposit address" }));
    expect(html).toContain("<svg");
    expect(html).toContain('aria-label="QR code of the deposit address"');
    expect(html).toContain("<path");
    expect(html).toContain("/brand/icon.svg"); // the LocaX mark sits in the centre
  });
});
