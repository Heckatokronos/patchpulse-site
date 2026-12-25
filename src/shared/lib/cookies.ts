export function writeClientCookie(name: string, value: string, maxAgeSecs = 31536000): void {
  if (typeof document === "undefined") return;
  const secureAttr =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSecs}; SameSite=Lax${secureAttr}`;
}
