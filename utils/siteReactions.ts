export interface SiteReaction {
  siteLabel: string;
  line: string;
  tone: 'info' | 'happy' | 'warn';
}

interface SiteRule {
  match: (host: string) => boolean;
  siteLabel: string;
  normalLines: string[];
  focusWarnLine?: string;
  normalTone?: 'info' | 'happy' | 'warn';
}

const SITE_RULES: SiteRule[] = [
  {
    match: (h) => h === 'github.com' || h.endsWith('.github.com'),
    siteLabel: 'GitHub',
    normalLines: [
      'GitHub PRs looking clean! Don’t forget to push 🚀',
      'Commit, push, tidy tabs — peak developer energy 💻',
    ],
    normalTone: 'happy',
  },
  {
    match: (h) =>
      h.includes('leetcode.com') ||
      h.includes('neetcode.io') ||
      h.includes('codeforces.com') ||
      h.includes('hackerrank.com'),
    siteLabel: 'Coding Grind',
    normalLines: [
      'LeetCode grind! O(1) tabs, O(n) brainpower 🧠',
      'Sliding window? How about closing windows too! 😄',
    ],
    normalTone: 'happy',
  },
  {
    match: (h) => h.includes('stackoverflow.com'),
    siteLabel: 'Stack Overflow',
    normalLines: [
      'Stack Overflow rescue mission! Copy wisely 👀',
      'Found the green checkmark yet? Close the other 8 tabs!',
    ],
    normalTone: 'info',
  },
  {
    match: (h) => h === 'localhost' || h === '127.0.0.1',
    siteLabel: 'Localhost',
    normalLines: [
      'Localhost dev mode! Hope the build is green 🛠️',
      'Debugging locally? I’m cheering from the corner!',
    ],
    normalTone: 'happy',
  },
  {
    match: (h) =>
      h.includes('chatgpt.com') ||
      h.includes('claude.ai') ||
      h.includes('gemini.google.com'),
    siteLabel: 'AI Chat',
    normalLines: [
      'Chatting with AI? Hey, don’t replace me! 🤖',
      'Prompt engineering in progress ✨ Keep tabs tidy!',
    ],
    normalTone: 'info',
  },
  {
    match: (h) => h === 'youtube.com' || h === 'www.youtube.com' || h === 'm.youtube.com',
    siteLabel: 'YouTube',
    normalLines: [
      'YouTube rabbit hole detected 👀 Just one video, right?',
      '“One 5-minute video” famous last words 🍿',
    ],
    focusWarnLine: '🍅 Focus Sprint is ON — step away from YouTube!',
    normalTone: 'info',
  },
  {
    match: (h) => h === 'music.youtube.com' || h.includes('spotify.com'),
    siteLabel: 'Music',
    normalLines: [
      'Lo-fi beats unlocked! 🎧 Vibe check passed.',
      'Good tunes = good tab hygiene 🎵',
    ],
    normalTone: 'happy',
  },
  {
    match: (h) =>
      h.includes('netflix.com') ||
      h.includes('primevideo.com') ||
      h.includes('hotstar.com') ||
      h.includes('twitch.tv'),
    siteLabel: 'Streaming',
    normalLines: [
      'Popcorn time! 🍿 Don’t let your other tabs pile up!',
      'Binge watch break? Just don’t hoard 30 tabs!',
    ],
    focusWarnLine: '🍅 Caught watching streams during Focus Mode!',
    normalTone: 'info',
  },
  {
    match: (h) => h === 'reddit.com' || h.endsWith('.reddit.com'),
    siteLabel: 'Reddit',
    normalLines: [
      'Reddit scrolling… RIP your next 20 minutes 😅',
      'Another thread? Don’t open 10 comment tabs!',
    ],
    focusWarnLine: '🍅 Focus Mode alert! Close Reddit & protect your +25% bonus!',
    normalTone: 'warn',
  },
  {
    match: (h) =>
      h === 'x.com' ||
      h.endsWith('.x.com') ||
      h.includes('twitter.com') ||
      h.includes('instagram.com'),
    siteLabel: 'Socials',
    normalLines: [
      'Doomscroll radar beeping! Stay hydrated 👀',
      'Quick scroll check-in — remember to blink!',
    ],
    focusWarnLine: '🍅 Doomscrolling during a Focus Sprint?! Back to work!',
    normalTone: 'warn',
  },
  {
    match: (h) => h.includes('linkedin.com'),
    siteLabel: 'LinkedIn',
    normalLines: [
      'Networking mode! 💼 Looking sharp out there!',
      'Thrilled to announce… you kept your tabs tidy! 😄',
    ],
    normalTone: 'info',
  },
  {
    match: (h) => h === 'mail.google.com' || h.includes('outlook.live.com'),
    siteLabel: 'Inbox',
    normalLines: [
      'Inbox zero dreams! ✉️ You got this.',
      'Clearing emails AND clearing tabs? Legend.',
    ],
    normalTone: 'info',
  },
  {
    match: (h) =>
      h === 'docs.google.com' || h.includes('notion.so') || h.includes('figma.com'),
    siteLabel: 'Workspace',
    normalLines: [
      'Creating masterpieces! ✨ Keep those tabs tidy.',
      'Deep creative flow — I’ll guard your RAM!',
    ],
    normalTone: 'happy',
  },
  {
    match: (h) => h.includes('amazon.') || h.includes('flipkart.com'),
    siteLabel: 'Shopping',
    normalLines: [
      'Window shopping? 🛒 Spend Tab Coins in my shop instead!',
      'Don’t leave 15 product tabs open “for later” 😅',
    ],
    focusWarnLine: '🍅 Shopping mid-Focus Sprint?! Stay locked in!',
    normalTone: 'info',
  },
  {
    match: (h) => h.includes('wikipedia.org'),
    siteLabel: 'Wikipedia',
    normalLines: [
      'Wikipedia deep dive! 6 clicks away from quantum physics 📚',
      'Knowledge hoard > Tab hoard! Close finished articles!',
    ],
    normalTone: 'info',
  },
];

/**
 * Returns a playful, 100% local site-aware reaction for the given URL,
 * or `null` if the hostname does not match a known category.
 */
export function getSiteReaction(
  rawUrl?: string | null,
  options: { isFocusing?: boolean } = {},
): SiteReaction | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let host = '';
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    host = parsed.hostname.toLowerCase();
  } catch {
    return null;
  }

  for (const rule of SITE_RULES) {
    if (!rule.match(host)) continue;
    if (options.isFocusing && rule.focusWarnLine) {
      return {
        siteLabel: rule.siteLabel,
        line: rule.focusWarnLine,
        tone: 'warn',
      };
    }
    // Deterministically pick a line by hour so it feels fresh without flickering on re-render
    const idx = new Date().getHours() % rule.normalLines.length;
    return {
      siteLabel: rule.siteLabel,
      line: rule.normalLines[idx] ?? rule.normalLines[0]!,
      tone: rule.normalTone ?? 'info',
    };
  }

  return null;
}
