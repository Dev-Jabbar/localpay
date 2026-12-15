# LocalPay

**Price in your money. Pay in USDC.**

LocalPay is an Android app for a seller who thinks in local currency and a buyer who holds USDC. The seller types a price (for example ₦1500), the app converts it at the live rate and shows a Solana Pay QR code, and the buyer scans it and pays from their own wallet. It runs on **Solana devnet** with test tokens, not real money.

**[Download the APK](https://github.com/Dev-Jabbar/localpay/releases/latest/download/localpay.apk)** (about 27 MB, for 64-bit ARM Android phones)

## Screenshots

| Sell | Pay | Receipt |
|---|---|---|
| ![Sell](docs/screenshots/sell.png) | ![Pay](docs/screenshots/pay.png) | ![Receipt](docs/screenshots/receipt.png) |

## What it does

- Prices in NGN, USD, EUR, GBP, CNY or INR
- Seller QR code that can be saved to the phone, sent to a buyer, or shared as a copied payment link
- Buyer can scan with the camera, pick a saved QR from photos, or paste the payment link
- Payment screen showing the amount, currency, rate and both addresses before paying
- Buyer receipt with amount, rate, time and transaction signature
- Wallet tab showing the value of your devnet SOL at the live price
- Short in-app tutorial

## How Coingecko API is used

The exchange rate is the core of the app: without it there is no USDC amount and no QR code.

- The app calls a small proxy ([`proxy/worker.js`](proxy/worker.js), a Cloudflare Worker). The proxy calls CoinGecko Pro `/simple/price` for `usd-coin` and `solana` in the chosen currency.
- The API key is stored only as a Worker secret. It is not in the app or in this repository.
- The proxy caches each currency for 30 seconds.
- The rate is written into the payment QR, so the buyer sees the rate the price was converted at.
- "Data by Coingecko API" is shown where the data appears.

## How Solana Mobile is used

- Built from the `expo-kit-minimal` template as a native Android app (Expo and React Native).
- Seeker Connect handles connecting the wallet, sign in, message signing and sending transactions.
- The QR code is a Solana Pay style link (`solana:<seller>?amount=...&spl-token=...`).
- The payment is a devnet USDC `transferChecked`. If the seller has no USDC account yet, the buyer's transaction creates it.
- Phone features: camera scanning, saving to photos, and the Android share sheet.

## Try it with one phone

1. Install the APK and a wallet. **Solflare** is recommended, set to **devnet**.
2. Make two wallet accounts: a buyer and a seller.
3. Give the buyer devnet SOL (for fees) from [faucet.solana.com](https://faucet.solana.com) and devnet USDC from [faucet.circle.com](https://faucet.circle.com) (choose **Solana Devnet**).
4. With the seller account active, connect in the **Wallet** tab. In **I'm selling**, enter a price and tap **Save QR** (or **Copy payment link** to send the link as text).
5. In **Wallet**, disconnect. Switch to the buyer account and connect again.
6. In **I'm paying**, tap **Pick QR from photos** (or **Paste a payment link instead**), check the details, then **Pay now**.

## Recommended wallet

Use **Solflare** (set to devnet). Connect, sign in, message signing and USDC payments work with it.

Phantom is not yet supported for payments.

## Known limits

- Devnet only.
- "Payment sent" means the wallet returned a signature. The app does not yet check on chain that it was confirmed.
- Only the buyer gets a receipt. The seller checks their wallet.
- The rate is fetched when the screen loads or the currency changes. It does not refresh on a timer, and a QR code does not expire.
- The buyer sees the currency and rate written in the QR. The app does not re-check them.
- On one home Wi-Fi network the app could not reach `api.devnet.solana.com`. Mobile data worked.

## How the payment link works

The QR code is a Solana Pay style link drawn as a picture:

```
solana:<seller wallet>?amount=<USDC>&spl-token=<devnet USDC mint>&label=LocalPay&message=NGN 1500 at 1376.27
```

The buyer's app checks that it is a `solana:` link for the devnet USDC mint with an amount above zero, shows the amount and rate, then builds the USDC transfer for the buyer's wallet to approve.

## Run it from source

You need Node 22, Android Studio (SDK and JDK) and an Android phone with USB or wireless debugging.

```bash
git clone https://github.com/Dev-Jabbar/localpay.git
cd localpay
npm install
npx expo run:android                      # development build
npx expo run:android --variant release    # standalone APK

# smaller APK (64-bit ARM only), after the first build:
cd android && ./gradlew assembleRelease -x lint -x test -PreactNativeArchitectures=arm64-v8a -Pexpo.useLegacyPackaging=true
```

**Windows:** the release build can fail with a `ninja: error: mkdir(...)` path length error. Add this line to the generated `android/app/build.gradle`, then build again:

```gradle
android { externalNativeBuild { cmake { buildStagingDirectory "C:/lc" } } }
```

**Your own proxy:** deploy `proxy/worker.js` as a Cloudflare Worker, add the secret `CG_KEY` (see `.env.example`), and set `RATE_URL` in `components/use-usdc-rate.ts`.
