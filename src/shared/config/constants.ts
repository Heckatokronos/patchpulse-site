export const DISCORD_INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=1280789390100005015";

export const APP_FALLBACK_VERSION = "0.8.0";

export const ALLOWED_IMAGE_HOST_LIST = [
  "clan.fastly.steamstatic.com",
  "cmsassets.rgpub.io",
  "images.contentstack.io",
  "blz-contentstack-images.akamaized.net",
  "ddragon.leagueoflegends.com",
] as const;

export const ALLOWED_IMAGE_HOSTS = new Set<string>(ALLOWED_IMAGE_HOST_LIST);
