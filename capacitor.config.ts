import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.tiendaortiz.delfistore",
  appName: "Delfi Store",
  webDir: "capacitor-web",
  backgroundColor: "#111111",
  server: {
    url: "https://delfi-store-nine.vercel.app",
    cleartext: false,
    androidScheme: "https",
    allowNavigation: [
      "delfi-store-nine.vercel.app",
      "*.vercel.app",
      "js.stripe.com",
      "api.stripe.com",
      "checkout.stripe.com",
      "hooks.stripe.com",
    ],
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
