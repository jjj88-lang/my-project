// Stand-in for src/lib/use-signed-in.ts inside the offline preview, where there are no cookies:
// "signed in" means one of the sample dashboards is being shown.
declare global {
  interface Window {
    __pvSignedIn?: () => boolean;
  }
}

export const SIGNED_IN_HINT = "signed_in";

export function useSignedIn(): boolean {
  return typeof window !== "undefined" && window.__pvSignedIn ? window.__pvSignedIn() : false;
}
