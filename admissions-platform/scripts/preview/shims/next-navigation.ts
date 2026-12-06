// Stand-in for next/navigation inside the offline preview. Components are restarted on every page
// change there, so the current address only has to be right when they start.
declare global {
  interface Window {
    __pvPath?: () => string;
  }
}

export function usePathname(): string {
  return typeof window !== "undefined" && window.__pvPath ? window.__pvPath() : "/en";
}
