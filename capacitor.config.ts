import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.hifznexa.app",
  appName: "HifzNexa",
  webDir: "out",
  android: {
    allowMixedContent: false,
  },
};

export default config;
