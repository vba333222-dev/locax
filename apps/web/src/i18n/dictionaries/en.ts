/**
 * English copy (default language). ru.ts, zh.ts and ja.ts must have the same shape.
 * Copy rules: plain English, no crypto jargon without explanation, no claims of licensing,
 * approval, guaranteed speed or "instant" anything.
 */
export const en = {
  meta: {
    siteName: "LocaX",
    description: "Convert USDT to IDR with transparent fees. Built for travelers in Bali.",
  },
  nav: {
    guide: "Guide",
    track: "Track Order",
    tryCalculator: "Try Calculator",
    howItWorks: "How It Works",
    locations: "Locations",
    faq: "FAQ",
    getStarted: "Get Started",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    language: "Language",
    skip: "Skip to content",
    home: "LocaX home",
    signIn: "Sign In",
    account: "Your Account",
  },
  home: {
    chooseArea: "Choose This Area",
    areaMore: "Cash delivery in {area}",
    feesTitle: "Every fee on screen before you agree",
    courierLine: "Cash delivery adds a courier fee that depends on the area.",
    deliveryTitle: "Cash delivery areas in Bali",
    deliveryClosed: "Planned areas. Orders are not open yet.",
    deliveryPaused: "Cash delivery is paused for now. Choose another payout method in the calculator.",
  },
  hero: {
    title1: "Turn Your USDT Into IDR.",
    title2: "Cash to Kuta & Denpasar.",
    sub: "Transparent USDT to IDR conversion for travelers, with cash delivered where you stay in selected Bali areas.",
    metaTitle: "LocaX: USDT to IDR cash in Bali, Kuta & Denpasar",
    metaText: "Exchange USDT for Indonesian rupiah in Bali. See the rate and every fee before you send, then get IDR cash delivered in Kuta or Denpasar, or a bank transfer.",
  },
  calc: {
    promo: {
      "open": "Have a promo code?",
      "label": "Promo code",
      "apply": "Apply",
      "applying": "Checking…",
      "remove": "Remove promo",
      "percent": "{value}% off the service fee",
      "idr": "IDR {value} bonus",
      "below": "Applies from {min} USDT",
      "reasons": {
        "UNKNOWN": "We don't know this code. Check the spelling.",
        "EXPIRED": "This promo has ended.",
        "USED_UP": "This code has been used up.",
        "MIN_AMOUNT": "This code needs at least {min} USDT.",
        "ALREADY_USED": "You have already used this promo.",
        "RATE_LIMITED": "Too many tries. Wait a minute and try again.",
        "NETWORK": "We couldn't check the code. Try again."
      }
    },
    spread: "Rate spread",
    spreadNote: "The margin between the market rate and our rate.",
    noHidden: "No hidden fees",
    noHiddenNote: "Every fee is listed above.",
    atmSplit: "ATM {atm} · {rest} to your LocaX balance",
    atmTooSmall: "Below one ATM banknote ({note}). Pick another payout method or a larger amount.",
    guideLink: "New to USDT? Read the 5-minute guide",
    stickyContinue: "Continue",
    stickySee: "See your rate",
    continuePreview: "See What Happens Next",
    previewNote: "Orders are not open yet. This is a preview of your figures.",
    title: "Exchange calculator",
    send: "You send",
    receive: "You receive (estimated)",
    network: "Network",
    networkHelp: "The blockchain you will send USDT on. Pick the same network your wallet uses.",
    payout: "Payout method",
    location: "Delivery area",
    rate: "Market rate",
    demoBadge: "Demo rate, not live",
    demoNote: "This rate is a placeholder for preview only. Live market rates are connected in a later release.",
    breakdown: "Payout Breakdown",
    gross: "Converted amount",
    serviceFee: "LocaX service fee",
    serviceFeeNote: "Processing & liquidity fee",
    networkFee: "Network fee",
    networkFeeNote: "{amount} · LocaX's on-chain cost to settle your transfer",
    promoLine: "Promo",
    youReceive: "You receive",
    estimatedPayout: "Estimated payout",
    courierFee: "Courier fee",
    courierNote: "paid to the courier, not taken from your payout",
    senderFeeNote: "Your wallet/exchange may charge its own sending fee. That goes to them, not LocaX.",
    youWillSend: "Total USDT to send",
    continue: "Continue Exchange",
    min: "Minimum",
    max: "Maximum",
    errors: {
      invalid: "Enter a valid amount, numbers only.",
      belowMin: "The minimum is {limit} USDT.",
      aboveMax: "The maximum is {limit} USDT.",
      payoutLow: "After fees, the payout would be below the minimum of Rp{limit}.",
    },
    methods: { cash: "Cash delivery", bank: "Bank transfer", ewallet: "E-wallet", atm: "ATM cardless" },
    methodNote: "Availability of each payout method can vary.",
    modeNotes: {
      DEDUCT_PERCENT: "The service fee is deducted from your converted amount.",
      ADD_PERCENT: "The service fee is added on top: you send a little extra USDT.",
      FIXED: "A fixed service fee is deducted from your converted amount.",
    },
    illustrative: "All figures are illustrative until live rates and fees are enabled.",
    live: {
      live: "Live rate",
      delayed: "Delayed rate",
      connecting: "Connecting…",
      unavailable: "Rates unavailable",
      source: "Source: {source}",
      updated: "Updated {seconds}s ago",
      delayedNote: "This rate is from a backup path and may be slightly behind the market.",
      noNetworksTitle: "Quotes open soon",
      noNetworksText: "We are setting up the networks you can send USDT on. Your price will appear here as soon as one is ready.",
      unavailableTitle: "Quotes are paused",
      unavailableText: "We cannot show a fresh market rate right now, so we are not showing a price. Please try again in a moment.",
      connectingText: "Fetching the latest market rate…",
      sources: { indodax: "Indodax", tokocrypto: "Tokocrypto" },
    },
  },
  how: {
    title: "How it works",
    intro: "Four steps from USDT in your wallet to IDR in your hand.",
    steps: [
      { title: "Enter your USDT amount", text: "Tell us how much you want to exchange and choose how you want to be paid." },
      { title: "Review the rate and fees", text: "You see the rate, service fee, network fee and any courier fee as separate lines before you commit." },
      { title: "Send USDT on the selected network", text: "Use the wallet address and network shown for your order. The network must match exactly." },
      { title: "Receive IDR", text: "Once your deposit is verified, we pay out by cash delivery, bank transfer or e-wallet." },
    ],
  },
  locations: {
    title: "Where we serve",
    intro: "We are starting in Bali. Coverage for cash delivery depends on courier availability and may change.",
    disclaimer: "Courier fees and delivery times depend on the area and can change. Delivery times are estimates, not guarantees.",
    deliveryLabel: "Cash delivery",
    feeLabel: "Estimated courier fee",
    timeLabel: "Estimated time",
    statusLabel: "Status",
    status: { available: "Accepting orders", planned: "Planned area", limited: "Limited coverage", soon: "Coming soon" },
    unavailable: "Not available",
    available: "Available",
    viewAll: "See all locations",
    items: {
      canggu: { name: "Canggu", text: "Surf breaks, cafes and a large community of long-term visitors." },
      seminyak: { name: "Seminyak", text: "Beach clubs, boutiques and restaurants along the west coast." },
      ubud: { name: "Ubud", text: "Rice terraces, temples and art markets in the island's cultural heart." },
      kuta: { name: "Kuta", text: "Busy beachfront close to the airport, with plenty of shops and nightlife." },
      uluwatu: { name: "Uluwatu", text: "Clifftop temples, surf spots and sunset viewpoints on the southern peninsula." },
      sanur: { name: "Sanur", text: "A calm, walkable east-coast beach town, popular with families." },
      denpasar: { name: "Denpasar", text: "Bali's capital, with local markets and everyday city life." },
    },
  },
  faqPage: { title: "Frequently asked questions", intro: "Short answers to the questions travelers ask most." },
  faq: [
    { q: "What is USDT?", a: "USDT (Tether) is a digital token designed to track the value of the US dollar. People hold it in crypto wallets. LocaX does not issue USDT, and its value can differ slightly from one US dollar." },
    { q: "How do I convert USDT to IDR?", a: "Enter your amount, review the fees, pick a payout method, then send USDT to the wallet address shown for your order on the network you selected. After we verify your deposit, we pay out in IDR." },
    { q: "Which blockchain networks are supported?", a: "The available networks are shown in the calculator and can change. Each network has its own address format and fee, so always select the same network your wallet will use." },
    { q: "How are exchange rates calculated?", a: "We use live bid prices from Indonesian exchange order books, because you are selling USDT. If a fresh price is not available, quotes are paused. A quote is locked for a short time once you create an order." },
    { q: "What is the service fee?", a: "It is LocaX's fee for the conversion service. By default it is deducted from your converted IDR amount and shown as its own line. The percentage and how it is applied are set by the operator and always shown before you commit." },
    { q: "What is the gas fee?", a: "Also called a network fee. It is what the blockchain charges to move your USDT. It depends on the network you choose, and we show it as a separate line." },
    { q: "Is courier delivery available?", a: "In selected areas of Bali, depending on courier availability. The courier fee is calculated separately by area and is shown before you confirm." },
    { q: "How long does an exchange take?", a: "It depends on how fast the blockchain confirms your transfer, how quickly we verify it, and your payout method. We show estimates but do not guarantee a specific time." },
    { q: "Can I exchange without an Indonesian bank account?", a: "Cash delivery does not need an Indonesian bank account. Bank transfer and e-wallet payouts need an account that can receive IDR. Identity checks may be required." },
    { q: "What happens if I send USDT using the wrong network?", a: "Funds sent on the wrong network may be lost and cannot always be recovered. Check the network twice before sending. If it happens, contact us with your order reference right away. We cannot promise recovery." },
    { q: "What happens if the market price changes?", a: "Your quote is valid for a limited time. If your deposit arrives after it expires, the order may be reviewed and re-quoted at the then-current rate." },
  ],
  orderForm: {
    promoRefused: "Your promo can't be used for this order: {reason}",
    promoDrop: "Continue without the promo",
    atmBank: "ATM bank",
    atmPhone: "Phone number for the code",
    atmTitle: "How cardless ATM works",
    atmRules: ["After your USDT is verified, we send a cardless withdrawal code to this phone.", "Use it at a BCA, Mandiri or Permata ATM (the bank you pick) within 30 minutes. After that the code expires and a new one is needed.", "Order only when you are within 1 km of that bank's ATM.", "Your bank's cardless limits and banknote sizes apply."],
    ackAtm: "I am within 1 km of an ATM of the bank I picked and will withdraw within 30 minutes of receiving the code.",
    atmSignInTitle: "Sign in to use cardless ATM",
    atmSignInText: "An ATM pays whole banknotes only. The small remainder goes to your LocaX balance, so it needs an account. Your quote stays as it is.",
    atmSignIn: "Sign In and Continue",
    useBalance: "Use my LocaX balance ({amount})",
    fromBalance: "From your LocaX balance",
    totalPayout: "Total payout",
    confirmTitle: "Confirm and create",
    required: "Fill in this field.",
    ackRequired: "Tick this box to continue.",
    payoutDetails: "Payout details",
    leaveWarn: "Leave this page? The details you entered will be lost.",
    title: "Create your order",
    intro: "Check your details. Your quote is locked when you create the order, for a limited time.",
    summary: "Your selection",
    amount: "Amount",
    network: "Network",
    payout: "Payout",
    area: "Delivery area",
    yourDetails: "Your details",
    name: "Full name",
    contact: "Email or WhatsApp",
    contactHint: "We use this only about this order. Give an email address to get updates on it.",
    deliveryAddress: "Hotel, villa or address in Bali",
    phone: "Phone for the courier (optional)",
    bankName: "Bank",
    accountNumber: "Account number",
    accountHolder: "Account holder name",
    provider: "E-wallet",
    phoneNumber: "E-wallet phone number",
    ackNetwork: "I will send USDT on the selected network only. A wrong network can mean lost funds.",
    ackTerms: "I have read and accept the Terms and the Risk disclosure.",
    terms: "Terms",
    risk: "Risk disclosure",
    submit: "Create order and lock quote",
    submitting: "Creating order…",
    lockNote: "The rate may differ slightly from the preview. The exact figures are shown once your quote is locked.",
    missing: "Your selection is incomplete. Go back to the calculator and choose an amount, network and payout method.",
    back: "Back to calculator",
    errors: {
      ORDERS_CLOSED: "Ordering is not open yet.",
      RATE_UNAVAILABLE: "We cannot lock a fresh market rate right now. Please try again in a moment.",
      QUOTE_INVALID: "This amount or combination is not available. Check the limits in the calculator.",
      NETWORK_UNAVAILABLE: "This network is not available right now.",
      LOCATION_UNAVAILABLE: "Cash delivery is not available in this area.",
      INVALID_INPUT: "Please check the highlighted details and try again.",
      RATE_LIMITED: "Too many attempts. Please wait a minute.",
      FORBIDDEN: "The request was refused. Reload the page and try again.",
      INTERNAL: "Something went wrong on our side. Please try again.",
      ACCOUNT_REQUIRED: "Sign in to use cardless ATM.",
      ATM_TOO_SMALL: "This payout is below one ATM banknote. Pick another payout method or a larger amount.",
      BALANCE_CHANGED: "Your LocaX balance changed since this page opened. Check the new amount and submit again.",
      METHOD_UNAVAILABLE: "This payout method is not available right now. Go back to the calculator and pick another one.",
      TOO_MANY_ORDERS: "Too many orders in a short time. Pay or wait for one you already have, or contact us.",
    },
  },
  orderStatus: {
    fromBalance: "From your LocaX balance",
    atmSplit: "At the ATM {atm} · {rest} to your LocaX balance",
    atmCredited: "At the ATM {atm} · {rest} added to your LocaX balance",
    loading: "Loading your order…",
    keep: "Keep my order",
    cancelTitle: "Cancel this order?",
    cancelText: "Only cancel if you have not sent any USDT. This cannot be undone.",
    steps: ["Deposit", "Verification", "Approval", "Payout"],
    copyAmount: "Copy amount",
    title: "Your order",
    reference: "Reference",
    keepRef: "Keep this reference and page link. You need it to follow your order.",
    quoteLocked: "Quote locked",
    expiresIn: "Quote valid for",
    expired: "This quote has expired.",
    deposit: "Send your USDT",
    sendExactly: "Send exactly",
    exactNote: "The last decimals are yours alone: they tell us which payment is yours. Send the full amount shown. If your exchange takes its fee out of the amount, add the fee on top.",
    toAddress: "To this address",
    qrLabel: "QR code of the deposit address",
    onNetwork: "On this network",
    copy: "Copy address",
    copied: "Copied",
    depositWarn: "Send only USDT on the network shown. Funds sent on a different network or to a different address may be lost and cannot always be recovered. Check the first and last characters of the address in your wallet.",
    lateWarn: "If your deposit arrives after the quote expires, the order is reviewed and re-quoted at the then-current rate. It is never paid out at the old rate automatically.",
    breakdown: "Breakdown",
    cancel: "Cancel this order",
    cancelConfirm: "Yes, cancel order",
    cancelled: "Order cancelled.",
    loadError: "We could not load this order. Check the reference and try again.",
    refresh: "This page updates automatically.",
    statuses: {
      PENDING_DEPOSIT: { label: "Waiting for your deposit", text: "Send the USDT shown below before the quote expires." },
      DEPOSIT_RECEIVED: { label: "Deposit received", text: "We have recorded your deposit and will verify it." },
      UNDER_REVIEW: { label: "Under review", text: "We are verifying your deposit and details. Identity checks may be required." },
      REQUOTE_REQUIRED: { label: "New quote needed", text: "Your deposit arrived after the quote expired. We will contact you with an updated quote before paying out." },
      APPROVED: { label: "Approved", text: "Your order is approved and the payout is being prepared." },
      PAYING_OUT: { label: "Payout in progress", text: "Your IDR payout is being sent. Timing depends on the payout method." },
      COMPLETED: { label: "Completed", text: "Your payout has been completed." },
      REJECTED: { label: "Could not be processed", text: "We could not process this order. Any received USDT will be refunded. Contact us with your reference." },
      REFUNDED: { label: "Refunded", text: "Your USDT has been returned." },
      EXPIRED: { label: "Quote expired", text: "The quote expired before a deposit was recorded. Do not send USDT for this order. Create a new order." },
      CANCELLED: { label: "Cancelled", text: "This order was cancelled." },
    },
  },
  footer: {
    explore: "Explore",
    credits: "Photo credits",
    disclaimerOpen: "Crypto assets are volatile and carry risk. Nothing on this site is financial advice.",
    tagline: "USDT to IDR for travelers in Indonesia.",
    company: "Company",
    legal: "Legal",
    about: "About LocaX",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    risk: "Risk Disclosure",
    locations: "Supported locations",
    social: "Social media",
    soon: "coming soon",
    disclaimer: "Ordering is paused right now. Crypto assets are volatile and carry risk. Nothing on this site is financial advice.",
    rights: "LocaX. All rights reserved.",
  },
  legal: {
    updatedLabel: "Last updated",
    updated: "6 December 2026",
    contactNote: "Questions about this page? Message our support team on Telegram, using the link on our website.",
    terms: {
      title: "Terms of Service",
      intro: "These terms explain how LocaX works, what you can expect from us and what we need from you. Please read them before you place an order. By creating an order or an account, you agree to them.",
      sections: [
        {
          h: "1. About LocaX",
          p: [
            "LocaX is a service that converts USDT you own into Indonesian Rupiah (IDR). You send USDT to us, and we pay you IDR by the payout method you choose.",
            "In these terms, \"LocaX\", \"we\" and \"us\" mean the operator of this website, and \"you\" means the person using it.",
          ],
        },
        {
          h: "2. Who can use LocaX",
          p: [
            "To use LocaX you must:",
            "- be at least 18 years old and able to enter into a binding agreement;",
            "- own the USDT you send, and send it for yourself, not on behalf of someone else;",
            "- not use the service for anything unlawful, including money laundering, fraud or financing illegal activity.",
            "Payout methods, delivery areas and order limits are shown in the calculator and can change.",
          ],
        },
        {
          h: "3. Your quote",
          p: [
            "Before you commit, the calculator shows every part of the price as a separate line: the exchange rate, the rate spread, the service fee, the network fee and, for cash delivery, the courier fee.",
            "Our rate is based on live prices from Indonesian exchanges. If no fresh price is available, we pause new quotes rather than guess.",
            "When you create an order, your quote is locked for the time shown on your order page. The payout we show is the amount we pay for a deposit that matches the order and arrives in time.",
          ],
        },
        {
          h: "4. Fees",
          p: [
            "- Rate spread: the margin between the market rate and our rate.",
            "- Service fee: our fee for the conversion, shown as a percentage or a fixed amount.",
            "- Network fee: the cost of moving USDT on the blockchain you choose.",
            "- Courier fee: for cash delivery, set by area and paid separately from your payout.",
            "There are no hidden charges. The fees that apply to your order are the ones shown when you create it.",
          ],
        },
        {
          h: "5. Sending USDT",
          p: [
            "Send the exact amount shown, on the network you selected, to the deposit address on your order page. Always copy the address from the page of the order you are paying.",
            "Blockchain transfers cannot be reversed by us. USDT sent on a different network or to a different address may not be recoverable. If something goes wrong, contact us straight away with your order reference and we will do what we reasonably can to help.",
          ],
        },
        {
          h: "6. Checking your deposit and paying out",
          p: [
            "We pay out after your deposit has been received and confirmed on the blockchain and checked by our team.",
            "If the amount you sent differs from the order, or your deposit arrives after the quote has expired, we review the order before paying. For a late deposit we offer a new quote at the current rate; if you do not accept it, we refund your USDT.",
            "We may ask for information to confirm your identity or the source of funds, and we may hold, decline or cancel an order where the law requires it or where we see a risk of fraud. If we cannot complete an order after receiving your USDT, we refund it.",
          ],
        },
        {
          h: "7. Payout methods",
          p: [
            "- Cash delivery: a courier brings the Rupiah to you in the areas we serve. Please have your order reference ready and count the cash when it is handed to you.",
            "- Bank transfer and e-wallet: we send IDR to the account you give us. Please check the details carefully; a payment sent to an account you gave us in error may not be recoverable.",
            "- Cardless ATM, where offered: you withdraw whole banknotes at an ATM. Any amount below one banknote is added to your LocaX balance.",
            "Delivery and transfer times are estimates and depend on blockchain confirmations, our checks and the payout provider.",
          ],
        },
        {
          h: "8. Cancelling and refunds",
          p: [
            "You can cancel an order from its page at any time before you send USDT.",
            "Once USDT has been sent, an order cannot simply be cancelled, but if we cannot complete it, or you do not accept a new quote, we return the USDT we received to a wallet address you confirm with us. The blockchain network fee for sending it back may be deducted.",
          ],
        },
        {
          h: "9. Your account and balance",
          p: [
            "You can use LocaX without an account for most payout methods. With an account you sign in with a one-time code sent to your email, or with Google or Apple, and you can see your orders and your balance in one place.",
            "Your LocaX balance holds amounts that belong to you, such as the remainder of a cardless ATM payout. You can add it to a later order or withdraw it to a bank account or e-wallet. Every change to your balance is recorded and shown in your account history. The balance is not a bank account and does not earn interest.",
            "Please keep access to your email account secure. You are responsible for activity on your LocaX account.",
          ],
        },
        {
          h: "10. Tracking your order",
          p: [
            "Each order has a reference (LX-…) and a private link. Anyone with the private link can see the order's status, so please share it only with people you trust.",
          ],
        },
        {
          h: "11. Our responsibility",
          p: [
            "We take care to provide the service as described. We are not responsible for losses caused by information you gave us that was wrong, by blockchain networks or wallets we do not control, or by events beyond our reasonable control, such as network outages, natural events or actions of authorities.",
            "Nothing in these terms limits any rights you have that cannot be limited by law.",
          ],
        },
        {
          h: "12. Changes and governing law",
          p: [
            "We may update these terms from time to time. The version on this page applies to orders created after it is published; the date at the top shows when it last changed.",
            "These terms are governed by the laws of the Republic of Indonesia.",
          ],
        },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      intro: "We collect only what we need to convert your USDT and pay you, we protect it, and we never sell it. This page explains what we collect, why, and the choices you have.",
      sections: [
        {
          h: "1. What we collect",
          p: [
            "- Order details: the amount, network, payout method, deposit transaction and order history.",
            "- Contact details: your name and the contact you give us (email, phone or messenger).",
            "- Payout details: bank or e-wallet account details, or, for cash delivery, your delivery address and phone number.",
            "- Account details, if you create an account: your email address and, if you sign in with Google or Apple, the basic profile those services share (such as your email).",
            "- Profile details, if you add them: your full name, your WhatsApp or Telegram contact and your country.",
            "- Technical data: your IP address and basic request information, used for security and to prevent abuse.",
            "- Identity information, only if we need to ask for it to complete or review an order.",
            "We never ask for your wallet's seed phrase or private keys.",
          ],
        },
        {
          h: "2. Why we use it",
          p: [
            "- To create and process your order and pay you out.",
            "- To contact you about your order when needed.",
            "- To keep your account and balance working.",
            "- To fill in your orders from your profile, so you do not have to type the same details again.",
            "- To show you, in your account, LocaX partner merchants in Kuta and Denpasar where you can use a remaining balance, and loyalty rewards.",
            "- To prevent fraud and misuse, and to keep the service secure.",
            "- To meet our legal and accounting obligations.",
            "We never sell your data or share it with merchants or anyone else for their marketing.",
          ],
        },
        {
          h: "3. How we protect it",
          p: [
            "Your payout details are encrypted when stored. Only authorised staff can view them; they sign in with a password and two-step verification, and every view is recorded. The whole site is served over an encrypted connection.",
          ],
        },
        {
          h: "4. Cookies and storage on your device",
          p: [
            "We use only what the service needs to work. If you sign in, our sign-in provider sets cookies that keep you signed in. Your browser also remembers the references of orders created on that device, so you can find them again on the Track page; this stays on your device. We do not use advertising or tracking cookies.",
          ],
        },
        {
          h: "5. How long we keep it",
          p: [
            "We keep order and transaction records for as long as accounting and legal obligations require. Data we no longer need is deleted or anonymised.",
          ],
        },
        {
          h: "6. Your choices and rights",
          p: [
            "You can ask us to show you the data we hold about you, to correct it, or to delete it. Some records must be kept for legal reasons even after a deletion request; we will tell you when that applies. To make a request, message our support team on Telegram with your order reference or account email.",
          ],
        },
        {
          h: "7. Children",
          p: [
            "LocaX is not intended for anyone under 18, and we do not knowingly collect their data.",
          ],
        },
        {
          h: "8. Changes to this policy",
          p: [
            "If we change how we handle data, we will update this page and the date at the top.",
          ],
        },
      ],
    },
    risk: {
      title: "Risk Disclosure",
      intro: "Converting crypto is straightforward when you know the few things that matter. This page explains them in plain words, and what we do to help, so you can order with confidence.",
      sections: [
        {
          h: "Prices move",
          p: [
            "The USDT/IDR rate changes during the day. USDT is designed to track the US dollar, but its price can move slightly away from one dollar.",
            "How we help: you see the full price before you commit, and your quote is locked for the time shown on your order page. If a fresh market price is not available, we pause quotes instead of guessing.",
          ],
        },
        {
          h: "Blockchain transfers are final",
          p: [
            "Once sent, a USDT transfer cannot be reversed. Sending on a different network than the one you selected, or to a different address, can mean the funds cannot be recovered.",
            "How we help: your order page shows the network, the exact amount and the deposit address, with a copy button. Check the network twice before sending, and contact us at once if something goes wrong.",
          ],
        },
        {
          h: "Quotes have a time limit",
          p: [
            "If your USDT arrives after your quote has expired, the original price no longer applies.",
            "How we help: we never reprice silently. We offer you a new quote at the current rate, and if you do not accept it, we return your USDT.",
          ],
        },
        {
          h: "Times are estimates",
          p: [
            "How long an exchange takes depends on blockchain confirmations, our checks and your payout method. Busy networks, bank processing or courier availability can add time.",
            "How we help: you can follow every step on your order page, and our support team can tell you where your order is.",
          ],
        },
        {
          h: "Payout details matter",
          p: [
            "A bank or e-wallet payment sent to the account details you gave may not be recoverable if they were wrong.",
            "How we help: the order form asks for each detail separately, so take a moment to check them before you create the order. For cash delivery, count the cash when the courier hands it to you.",
          ],
        },
        {
          h: "Keep your accounts safe",
          p: [
            "Scammers may pretend to be a service like ours. Use only this website, and never share your wallet's seed phrase or private keys with anyone. We will never ask for them.",
            "If you have a LocaX account, keep your email account secure, because sign-in codes are sent there.",
          ],
        },
        {
          h: "Service availability",
          p: [
            "Payout methods, delivery areas and limits can change, and the service may pause briefly, for example while market data is unavailable. Orders already created are handled as described in our Terms of Service.",
          ],
        },
        {
          h: "Not financial advice",
          p: [
            "LocaX is a conversion service. Nothing on this website is financial, legal or tax advice, and USDT is not offered here as a way to pay for goods or services in Indonesia.",
          ],
        },
      ],
    },
  },
  states: {
    emptyTitle: "Nothing here yet",
    emptyText: "When there is something to show, it will appear here.",
    errorTitle: "Something went wrong",
    errorText: "We could not load this page. Please try again.",
    retry: "Try again",
    notFoundTitle: "Page not found",
    notFoundText: "The page you are looking for does not exist or has moved.",
    backHome: "Back to home",
  },
  cta: { title: "Ready to see your numbers?", text: "Use the calculator to preview your exchange with every fee shown.", button: "Convert USDT", secondaryGuide: "New to USDT? Read the guide", start: "Start Exchange", panelTitle: "Ready when you are.", panelText: "See your IDR in seconds, with every fee shown before you commit." },
  track: {
    metaTitle: "Track your order",
    metaText: "Find your LocaX order by its reference and see where it is.",
    title: "Track your order",
    intro: "Enter the reference from your order page. It starts with LX-.",
    label: "Order reference",
    help: "Format LX-XXXXX-XXXXX. You can paste the whole order link.",
    submit: "Track Order",
    checking: "Checking…",
    notFound: "No order with this reference. Check each character and try again.",
    incomplete: "The reference has 10 characters after LX-.",
    rateLimited: "Too many tries. Wait a moment and try again.",
    deviceTitle: "Orders on this device",
    deviceNote: "Kept only in this browser. Anyone using this device can see this list.",
    deviceEmpty: "Orders you create on this device will appear here.",
    remove: "Remove {ref} from this device",
    noLookup: "We can't look up orders by name or contact details.",
    another: "Track Another Order",
    ctaTitle: "Not ordered yet?",
    ctaText: "See what you'd receive, with every fee shown.",
  },
  guide: {
    "metaTitle": "Beginner guide: your first USDT to IDR exchange",
    "metaText": "What you need, how networks work, how to check an address, and what happens after you send. Five minutes, plain words.",
    "title": "Your first exchange, step by step",
    "intro": "Never sent USDT before? This takes five minutes and covers the two mistakes that can't be undone.",
    "readTime": "5 minute read",
    "updated": "Updated",
    "contents": "Contents",
    "need": {
      "title": "What you need",
      "items": [
        {
          "title": "A wallet with USDT",
          "text": "Any wallet or exchange app that can send USDT, such as Trust Wallet, Binance or OKX."
        },
        {
          "title": "About ten minutes",
          "text": "Checking the quote, sending, and a few minutes for the network to confirm."
        },
        {
          "title": "Where you're staying",
          "text": "For cash, an address in Kuta or Denpasar. For a bank or e-wallet, the account details."
        }
      ]
    },
    "networks": {
      "title": "USDT travels on a network",
      "text": "The same USDT can move on different networks, like the same parcel on different roads. Your wallet and the LocaX address must be on the same road. Try it:",
      "wallet": "Your wallet sends on",
      "address": "The LocaX address is on",
      "match": "Same network. Your USDT arrives.",
      "mismatch": "Different networks. Money sent this way can be lost for good.",
      "tip": "Your order page shows the network next to the address. Pick exactly that one in your wallet."
    },
    "address": {
      "title": "Check the address, every time",
      "text": "Some malware swaps an address you copy for a lookalike. Compare the start, the middle and the end before you press send.",
      "onOrder": "Address on your order page",
      "pasted": "Address you pasted",
      "compare": "Compare",
      "again": "Compare Again",
      "found": "One character in the middle is different. Always check the whole address, or use the copy button on your order page.",
      "example": "Example, do not send"
    },
    "amount": {
      "title": "Send the amount shown",
      "text": "Send exactly the USDT your order asks for, before the timer runs out.",
      "fee": "Your wallet adds its own network fee on top. That fee is paid by you, to the network.",
      "hold": "Your quote holds for a limited time. If it runs out, create a new order instead of sending."
    },
    "after": {
      "title": "What happens next",
      "text": "A person checks every deposit by hand, then pays out. There are no emails or messages: your order page updates itself.",
      "steps": [
        "We see your deposit",
        "We check it and your details",
        "Your IDR is paid out"
      ],
      "track": "Track an Order"
    },
    "safety": {
      "title": "Stay safe",
      "items": [
        {
          "title": "We never message you first",
          "text": "Nobody from LocaX will contact you with a new address or a better deal."
        },
        {
          "title": "Never share your recovery phrase",
          "text": "No one needs it to send you IDR. Anyone who asks is trying to take your money."
        },
        {
          "title": "Only your own order page",
          "text": "Send only to the address shown on the order you created, on this website."
        }
      ]
    },
    "ctaTitle": "Ready? See what you'll receive",
    "ctaText": "The calculator shows every fee before you commit to anything."
  },
  contact: {
    askTitle: "Questions first?",
    askText: "Chat with a person on Telegram. If you have an order, mention its reference.",
    open: "Open Telegram",
    support: "Support",
    telegram: "Telegram",
    orderHelp: "Need help with this order? Message us on Telegram and mention your reference.",
    whatsapp: "Chat on WhatsApp",
    telegramChat: "Chat on Telegram",
  },
  signIn: {
    metaTitle: "Sign in",
    title: "Sign in to LocaX",
    intro: "We email you a 6-digit code. No password to remember. New here? The same code creates your account.",
    email: "Email",
    send: "Email Me a Code",
    sending: "Sending…",
    codeTitle: "Check your email",
    codeIntro: "We sent a 6-digit code to {email}. It is valid for 10 minutes.",
    code: "6-digit code",
    verify: "Sign In",
    verifying: "Checking…",
    resend: "Send a New Code",
    resendIn: "New code in {s} s",
    otherEmail: "Use Another Email",
    google: "Continue with Google",
    apple: "Continue with Apple",
    or: "or with email",
    finishing: "Signing you in…",
    errors: { email: "Enter a valid email address.", code: "That code is not right. Check the latest email and try again.", expired: "That code has expired. Send a new one.", tooMany: "Too many tries. Wait a minute, then try again.", generic: "Something went wrong. Try again in a moment." },
  },
  account: {
    metaTitle: "Your account",
    title: "Your account",
    loading: "Loading your account…",
    balance: "Your LocaX balance",
    balanceNote: "Banknote remainders from cardless ATM withdrawals. They are yours: use them in your next exchange or withdraw them.",
    withdraw: "Withdraw",
    useNext: "Use in My Next Exchange",
    history: "History",
    noHistory: "Nothing yet. After a completed ATM withdrawal, the remainder appears here.",
    orders: "Your orders",
    noOrders: "No orders yet.",
    signOut: "Sign Out",
    kinds: {
      atm_remainder: "ATM remainder from {ref}",
      order_use: "Used in {ref}",
      order_use_return: "Back from {ref} (it did not go ahead)",
      withdrawal: "Withdrawal requested",
      withdrawal_return: "Withdrawal returned to your balance",
      adjustment: "Correction by LocaX",
    },
    adjustmentTypes: { order_correction: "Correction for {ref}", compensation: "From LocaX", cash_payout: "Paid to you in cash", other: "Correction by LocaX" },
    withdrawTitle: "Withdraw your balance",
    amount: "Amount",
    minimum: "At least {min}.",
    sendTo: "Send to",
    methods: { bank: "Bank transfer", ewallet: "E-wallet" },
    submit: "Request Withdrawal",
    submitting: "Sending…",
    cancel: "Cancel",
    requested: "Withdrawal of {amount} requested. We send it by hand and mark it paid here.",
    rejected: "Your withdrawal of {amount} was returned to your balance. Reason: {reason}",
    paid: "Your withdrawal of {amount} was paid.",
    hideBalance: "Hide balance",
    profile: {
      title: "Your member card",
      invite: "Add a few details and your card fills itself in. Everything is optional and saves on its own.",
      member: "LocaX member",
      placeholderName: "Your name here",
      memberSince: "Member since {date}",
      name: "Full name",
      nameHint: "How we greet you, and the name on your orders.",
      contact: "Reach me on",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
      whatsappPlaceholder: "+61 412 345 678",
      telegramPlaceholder: "@username or phone number",
      contactHint: "Fills in your orders, so we can reach you about them. Never shared.",
      country: "Home country",
      chooseCountry: "Choose a country",
      saving: "Saving…",
      saved: "Saved",
      errors: { fullName: "Use 2 to 80 characters.", contact: "Check this number or username.", country: "Choose a country from the list.", generic: "Could not save. Check your connection; your text is still here." },
    },
    errors: { INSUFFICIENT_BALANCE: "That is more than your balance. Enter a smaller amount.", OPEN_WITHDRAWAL: "You already have a withdrawal waiting.", BELOW_MINIMUM: "That is below the minimum.", generic: "Something went wrong. Try again in a moment." },
  },
  area: {
    "calcText": "Cash delivery to {area} is already selected. Change the amount or the payout method to compare.",
    "tipsTitle": "Good to know in {area}",
    "faqTitle": "Questions about {area}",
    "other": "We also deliver cash in {area}",
    "home": "Home",
    "kuta": {
      "nav": "Cash in Kuta",
      "metaTitle": "USDT to IDR cash delivery in Kuta, Bali",
      "metaText": "Exchange USDT for rupiah in Kuta. See the rate, the courier fee and every other fee before you send, then get IDR cash brought to where you stay.",
      "title": "USDT to rupiah, cash delivered in Kuta",
      "intro": "Kuta sits next to Ngurah Rai airport, so it is often where a trip starts and where you first need cash. Send USDT, and a courier brings IDR to where you stay.",
      "aboutTitle": "Cash in Kuta, without the counter",
      "about": [
        "Kuta is busy and compact: Kuta Beach, Jalan Legian and the shopping streets around Beachwalk are a short ride from the airport. Money changers line almost every street, and the rates on their boards change from one block to the next.",
        "LocaX shows one rate, worked out from live prices on Indonesian exchanges, and every fee as its own line before you send anything. The courier fee and the delivery estimate for Kuta are in the calculator above."
      ],
      "tips": [
        {
          "title": "Say exactly where you are",
          "text": "Kuta's lanes (gang) are narrow and many hotels have similar names. Add the hotel or villa name, your room and a landmark to the address so the courier finds you first time."
        },
        {
          "title": "At a counter, use a licensed changer",
          "text": "If you also change cash at a money changer, choose one authorised by Bank Indonesia and count your notes before you leave the counter."
        },
        {
          "title": "ATM fees add up",
          "text": "Foreign cards usually pay a fee on every withdrawal at Indonesian ATMs, and each withdrawal has a limit, so a large amount can mean several fees."
        }
      ],
      "faq": [
        {
          "q": "How much is the courier fee in Kuta?",
          "a": "It is set for the Kuta area and shown in the calculator above and on your order before you confirm. It is a separate line, never hidden in the rate."
        },
        {
          "q": "How long does cash delivery in Kuta take?",
          "a": "The calculator shows the current estimate for Kuta. It depends on how fast your transfer confirms, courier availability and traffic, so it is an estimate, not a guarantee."
        },
        {
          "q": "Do I need an Indonesian bank account?",
          "a": "No. Cash delivery in Kuta does not need one. Identity checks may be required."
        }
      ]
    },
    "denpasar": {
      "nav": "Cash in Denpasar",
      "metaTitle": "USDT to IDR cash delivery in Denpasar, Bali",
      "metaText": "Exchange USDT for rupiah in Denpasar. See the rate and every fee before you send, then get IDR cash delivered to where you stay or work in Bali's capital.",
      "title": "USDT to rupiah, cash delivered in Denpasar",
      "intro": "Denpasar is Bali's capital and its working city: offices, hospitals, campuses and the island's biggest markets. If you live, work or study here, LocaX brings IDR cash to you.",
      "aboutTitle": "For people who stay longer",
      "about": [
        "Many people in Denpasar are not on a beach holiday. They work remotely, study, visit family or have business in the government district of Renon. In Bali, rent and market shopping are still often paid in cash.",
        "LocaX shows the rate, the courier fee for Denpasar and every other fee before you send. The rate comes from live prices on Indonesian exchanges, and a quote is held for a short time once you order."
      ],
      "tips": [
        {
          "title": "Give a clear address",
          "text": "Denpasar is spread out and traffic builds at rush hour. Add a landmark or a map link to your address so the courier finds you without calls."
        },
        {
          "title": "Check the limit for larger amounts",
          "text": "Each order has a minimum and a maximum, shown in the calculator. For rent or a longer stay, check the limit before you plan."
        },
        {
          "title": "Bank transfer works too",
          "text": "Have an Indonesian bank account or e-wallet? You can choose that payout instead of cash and skip the courier fee."
        }
      ],
      "faq": [
        {
          "q": "How much is the courier fee in Denpasar?",
          "a": "It is set for the Denpasar area and shown in the calculator above and on your order before you confirm. It is a separate line, never hidden in the rate."
        },
        {
          "q": "How long does cash delivery in Denpasar take?",
          "a": "The calculator shows the current estimate for Denpasar. It depends on how fast your transfer confirms, courier availability and traffic, so it is an estimate, not a guarantee."
        },
        {
          "q": "Can I be paid to a bank account instead?",
          "a": "Yes. Choose bank transfer or e-wallet in the calculator. You need an account that can receive IDR, and identity checks may be required."
        }
      ]
    }
  },
  "rate": {
    "nav": "USDT/IDR rate",
    "metaTitle": "USDT to IDR rate today in Bali, live",
    "metaText": "Today's USDT to rupiah rate in Bali, updated every minute, and exactly how much cash you receive for 100, 500 or 1,000 USDT after every fee.",
    "title": "USDT to IDR rate today",
    "intro": "The live market price of USDT in rupiah, and what you actually receive once every fee is taken off.",
    "market": "Market price",
    "updated": "Updated {time} WITA · bid price from {source}",
    "unavailable": "The live rate is not available right now. The calculator shows a quote again as soon as a fresh market price is back.",
    "tableTitle": "What you receive",
    "colSend": "You send",
    "colGet": "You receive",
    "colPer": "Per USDT",
    "tableNote": "On {network}, after the {spread}% rate spread, the {service}% service fee and the network fee. Cash delivery adds a courier fee, charged separately: {couriers}.",
    "outOfRange": "Outside the limits",
    "howTitle": "How the price is made",
    "how": [
      {
        "title": "The market price",
        "text": "We read the bid price for USDT/IDR on an Indonesian exchange, live. The bid is what buyers pay right now, so it is the realistic price for selling USDT."
      },
      {
        "title": "Spread and service fee",
        "text": "A small rate spread and a service fee are taken from the converted amount. Both are shown as their own lines, never hidden inside the rate."
      },
      {
        "title": "Network and courier",
        "text": "The blockchain network fee is deducted from your payout. For cash delivery, the courier fee depends on the area and is charged separately."
      }
    ],
    "calcText": "Type any amount to see the full breakdown, line by line.",
    "faqTitle": "Questions about the rate",
    "faq": [
      {
        "q": "Why is this rate lower than the one on Google?",
        "a": "Google shows a mid-market reference halfway between buying and selling. Selling USDT for rupiah happens at the buying (bid) price, which is a little lower."
      },
      {
        "q": "How often does the rate change?",
        "a": "The market price moves all the time. This page refreshes about every minute, and the calculator follows the live price."
      },
      {
        "q": "Is the rate fixed when I order?",
        "a": "Yes, for a limited time. Your quote is locked when you create the order, and the payout shown is what we pay for a matching deposit that arrives in time."
      }
    ],
    "ctaTitle": "Is USDT the best way for you to get cash?",
    "ctaText": "Compare an ATM, a money changer, an exchange app and cash delivery side by side.",
    "youGet": "You get per USDT",
    "youGetNote": "Sending 500 USDT, after every fee",
    "pick": "Tap an amount to put it in the calculator."
  },
  "cash": {
    "nav": "Bali cash options",
    "metaTitle": "USDT to cash in Bali: ATM vs money changer vs delivery",
    "metaText": "Holding USDT in Bali? Compare four ways to turn it into rupiah cash: an ATM, a money changer, an exchange app and cash delivery. Costs, time and pitfalls.",
    "title": "USDT to cash in Bali, without the ATM",
    "intro": "Send USDT from your phone and a courier brings rupiah to your door in Kuta or Denpasar. No Indonesian bank account, no ATM limits, every fee shown before you commit.",
    "cols": {
      "way": "Way",
      "need": "What you need",
      "cost": "What it costs",
      "time": "How long",
      "watch": "Watch out for"
    },
    "rows": [
      {
        "name": "Foreign card at an ATM",
        "need": "Your USDT already sold into your home bank account, and a card that works abroad.",
        "cost": "Your bank's foreign fee and currency margin, plus an ATM fee at some banks (Bank Mandiri started charging foreign cards in February 2026).",
        "time": "Days to sell the USDT and move the money home, then minutes at the ATM.",
        "watch": "Machines pay out only a few million rupiah per withdrawal. Decline the offer to convert in your home currency, and prefer ATMs inside banks."
      },
      {
        "name": "Money changer",
        "need": "Foreign banknotes, such as US or Australian dollars.",
        "cost": "Low at a licensed changer. The margin is built into the rate.",
        "time": "Minutes.",
        "watch": "Money changers trade banknotes, not USDT. Use licensed changers only and count your cash before you leave."
      },
      {
        "name": "Exchange app or P2P",
        "need": "Identity verification, and an Indonesian bank account or e-wallet to receive rupiah.",
        "cost": "Low trading fees, but you still need a way to turn a bank balance into cash.",
        "time": "Minutes to days, depending on verification.",
        "watch": "Short-stay visitors often cannot open the account. In P2P trades you depend on a stranger, and bank accounts can be frozen."
      },
      {
        "name": "LocaX cash delivery",
        "need": "USDT on TRC-20 or BEP-20, and an address in Kuta or Denpasar.",
        "cost": "A rate spread, a service fee and the network fee, plus a courier fee by area. Every line is shown before you confirm.",
        "time": "A courier brings the cash after your transfer is confirmed. The estimate is shown before you order.",
        "watch": "Only Kuta and Denpasar for now. Keep your order reference ready and count the cash at handover."
      }
    ],
    "notBestTitle": "When LocaX is not your best option",
    "notBest": [
      {
        "title": "You carry foreign cash",
        "text": "If you already have dollars or euros in banknotes, a licensed money changer is usually the cheapest way to rupiah."
      },
      {
        "title": "You have a fee-free travel card",
        "text": "If your money is already on a card without foreign fees, an ATM inside a bank is simple for smaller amounts."
      },
      {
        "title": "You live here with a local account",
        "text": "With an Indonesian bank account and a verified exchange app, selling on the app and withdrawing from your own bank is often cheaper."
      }
    ],
    "faqTitle": "Questions about getting cash",
    "faq": [
      {
        "q": "Can I withdraw crypto at a Bali ATM?",
        "a": "No. ATMs pay out from bank cards. USDT has to be sold for money in a bank account first, which takes time and fees."
      },
      {
        "q": "Do money changers in Bali take USDT?",
        "a": "Licensed money changers trade foreign banknotes. For USDT you need an exchange, a P2P trade or a service like LocaX."
      },
      {
        "q": "How much does LocaX charge?",
        "a": "A rate spread, a service fee and the network fee, all taken from the payout and shown line by line, plus a courier fee for cash delivery. Today's numbers are on the rate page."
      }
    ],
    "ctaTitle": "See what 500 USDT is worth today",
    "ctaText": "The live rate, every fee, and the exact rupiah you receive.",
    "heroLabel": "500 USDT at today's rate",
    "heroGet": "in cash, delivered in {area}",
    "heroCourier": "Courier fee in {area}: {courier}, charged separately.",
    "heroCta": "See my rate",
    "heroNoRate": "See today's rate and your exact payout.",
    "matrixTitle": "Four ways to rupiah, side by side",
    "best": "Best for USDT",
    "yes": "Yes",
    "no": "No",
    "partly": "Partly",
    "methodsShort": ["ATM", "Changer", "App / P2P", "LocaX"],
    "methods": [
      "ATM with a foreign card",
      "Money changer",
      "Exchange app or P2P",
      "LocaX"
    ],
    "criteria": [
      "Takes USDT directly",
      "No Indonesian bank account needed",
      "Cash brought to you",
      "Every fee shown before you commit",
      "Works on a short visit"
    ],
    "detailsSummary": "Read the details for each way",
    "stepsTitle": "Cash in three steps",
    "steps": [
      {
        "title": "Send USDT",
        "text": "Get your quote, then send USDT on TRC-20 or BEP-20 to the address on your order page."
      },
      {
        "title": "We confirm it",
        "text": "We check your transfer on the blockchain. Your quote stays locked for the time shown."
      },
      {
        "title": "Count your cash",
        "text": "A courier brings the rupiah to your address. Count it at handover, with your order reference ready."
      }
    ]
  },
};

export type Dictionary = typeof en;
