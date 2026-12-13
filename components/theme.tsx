"use client";

import { buttonFocus } from "./ui";

const KEY = "theme";

/**
 * Applies a saved theme before the first paint, so pages never flash the wrong
 * colors. It goes in <head>; the type change stops React warning about scripts
 * rendered in the browser.
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`,
      }}
    />
  );
}

/** Switches theme. Choosing the device's own theme goes back to following it. */
function toggleTheme() {
  const root = document.documentElement;
  const device = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const next = (root.dataset.theme ?? device) === "dark" ? "light" : "dark";
  const followsDevice = next === device;
  if (followsDevice) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (followsDevice) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Storage is blocked: the theme still applies until the next full load.
  }
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className={`rounded-full p-2 text-muted transition hover:bg-subtle hover:text-ink ${buttonFocus}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className="dark:hidden"
          d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
        />
        <g className="hidden dark:inline">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
