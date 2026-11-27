export const upstreamServices = {
  market: false,
  account: false,
  sync: false,
  privacy: false,
} as const;

export function isSettingsSectionVisible(id: string): boolean {
  if (id === "account") return upstreamServices.account;
  if (id === "sync") return upstreamServices.sync;
  if (id === "privacy") return upstreamServices.privacy;
  return true;
}
