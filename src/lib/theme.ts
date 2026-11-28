import { reducedNow } from './motion';

export type Theme = 'dark' | 'light';
const KEY = 'sparsh-theme';

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export function applyTheme(theme: Theme) {
  const set = () => {
    if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* storage unavailable */
    }
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  // View transitions cross-fade the two themes (opacity only).
  if (doc.startViewTransition && !reducedNow()) doc.startViewTransition(set);
  else set();
}
