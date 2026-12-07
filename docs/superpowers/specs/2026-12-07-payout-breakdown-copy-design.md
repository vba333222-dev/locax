# Payout breakdown: explain the current deductions

**Intent.** Tourists misread the fee board: the network fee looked like a mystery charge, and nothing said that their own wallet's sending fee is not LocaX's. Make the screen explain the deductions that already happen. No pricing change.

**Non-goals.** No change to `packages/pricing` (payout = gross − service − spread − network + promo; courier settled separately). No change to stored orders, admin, or the order status layout.

**Approaches.**
- Restructure per the original brief (network fee below the total, courier deducted): rejected, it contradicts the maths, so the rows would not add up and "not LocaX" would be untrue.
- Copy + layout only, network fee kept above the total with an explanation, courier and sender fees in a callout below it: **picked**.

**Design (FeeBoard only).**
Visible heading "Payout Breakdown" → Market rate (1 USDT) → Converted amount ({amount} USDT) → Rate spread (only if non-zero) → LocaX service fee (%) + "Processing & liquidity fee" → Promo (+, accent, only if applied) → Network fee ({network}) + "{n} USDT · LocaX's on-chain cost to settle your transfer" → rule → **You receive** → callout: courier line (cash only) and the sender-fee line (always).

"Exact" was dropped from the total label: the quote moves with the live rate until an order locks it.

**i18n.** EN changed: `rate`, `breakdown`, `serviceFee`, `courierNote`. New: `serviceFeeNote`, `networkFeeNote`, `promoLine`, `youReceive`, `senderFeeNote`. RU/ZH/JA got machine-drafted copies of the new keys; they need native review.
