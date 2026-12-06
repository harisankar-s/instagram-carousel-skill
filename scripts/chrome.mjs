import { existsSync } from 'node:fs';
// Uses the installed Google Chrome (no Chromium download). Override with CHROME=/path/to/chrome
export function chromePath() {
  const c = [process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
  const p = c.find(existsSync);
  if (!p) throw new Error('Chrome not found. Set CHROME=/path/to/chrome');
  return p;
}
