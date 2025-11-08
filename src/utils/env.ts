const webBaseUrl = process.env.EXPO_PUBLIC_WEB_BASE_URL || "https://bloxodes.com";

export const env = {
  webBaseUrl: webBaseUrl.endsWith("/") ? webBaseUrl.slice(0, -1) : webBaseUrl
};
