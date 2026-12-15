import type { Dictionary } from "../types";

export const enDictionary: Dictionary = {
  meta: {
    title: "PatchPulse - Patch notes, Clash & voice TTS for Discord",
    description:
      "PatchPulse is a Discord bot for League of Legends, VALORANT, Overwatch 2, Deadlock, Counter-Strike 2, and Dota 2 patch notes, interactive Clash LFG cards, and instant voice TTS.",
  },
  common: {
    close: "Close",
    botBadge: "BOT",
    youMention: "@You",
    freeSlot: "open",
    taken: "Taken",
    claim: "Claim",
    release: "Leave slot",
  },
  nav: {
    ariaLabel: "Primary navigation",
    features: "Features",
    tts: "Voice TTS",
    commands: "Commands",
    blog: "Changelog",
    install: "Install",
    addBot: "Add Bot",
  },
  theme: {
    buttonAria: "Appearance, Material You and Liquid Glass settings",
    title: "Appearance",
    surfaceLabel: "Surface (iOS Liquid Glass / Material)",
    surfaceAuto: "Auto",
    surfaceMaterial: "Material",
    surfaceLiquid: "Liquid",
    surfaceAutoLiquidHint: "Apple device detected → Liquid Glass",
    surfaceAutoMaterialHint: "Auto platform style → Material You",
    modeLabel: "Mode",
    modeAuto: "Auto",
    modeDark: "Dark",
    modeLight: "Light",
    paletteLabel: "Color palette (Material You)",
    systemMaterialYou: "System dynamic accent (Android / OS)",
    systemDetected: "Detected OS accent:",
    systemFallback: "Browser didn't expose an OS accent - using PatchPulse Teal",
    customColor: "Custom color",
  },
  opening: {
    tagLivePrefix: "Online · uptime",
    tagDemo: "Free Discord Bot",
    h1: "A Discord bot for game updates, squad signups, and voice chat TTS",
    copy: "Automatically posts clean update cards for League of Legends, VALORANT, Overwatch 2, Deadlock, CS2, and Dota 2, organizes 5-player Clash tournament teams in one click, and speaks your messages in voice when your mic is off.",
    addDiscord: "Add to Discord",
    commandsBtn: "All commands",
    setupHint: "1-minute setup via /setup, no external dashboard or login required.",
    serversLabel: "Servers:",
    factSourcesOk: "Riot & Steam: OK",
    factSourcesFail: "Riot & Steam: issue",
    factNoLogsCap: "Voice messages aren't stored",
  },
  preview: {
    ariaLabel: "Live preview of PatchPulse Discord cards",
    tabsAriaLabel: "Command preview tabs",
    tabNews: "Patch Notes",
    hintAutoPost: "auto-posted",
    slashUsedBy: "↳ Player used",
    botDataPrefix: "Live bot data ·",
    demoMode: "Demo mode",
    truncatedHint: "Showing preview - click «Read full post»",
    readMore: "📖 Read full post",
    openOriginal: "Open source ↗",
    emptyNewsPrefix: "No cached posts for",
    emptyNewsSuffix: "yet - the next polling cycle will fetch fresh updates.",
    coverAltFallback: "Patch cover art",
    lfgSubPrefix: "PatchPulse LFG • Filled",
    lfgDefaultCup: "Clash: Bandle City Cup (Day 1)",
    lfgFullMsg: "✅ Roster locked (5/5)! Good luck in the bracket!",
    lfgHintBefore: "Click ",
    lfgHintStrong: "Claim",
    lfgHintAfter: " next to any open lane to test the interactive card (local sandbox).",
    lfgLeave: "Leave roster",
    statusRegionPrefix: "League of Legends • Region",
    statusAlertsPrefix: "🔴 Active notices:",
    statusAllOk: "✅ All servers operational",
    statusRiotLink: "Riot Status ↗",
    statusNoIncidents: "No active incidents or scheduled maintenance right now.",
    statusUpdated: "Updated",
    statusRefreshing: "Refreshing…",
    statusRefresh: "🔄 Refresh",
    statusRateLimited: "Too many requests - please try again in a minute",
    statusFetchError: "Failed to refresh live data",
    statusNetworkError: "Unable to reach server",
    rotationTitle: "🔄 Free Champion Rotation",
    rotationMainPool: "Main pool",
    rotationNewPlayers: "New players",
    rotationUpToLvlPrefix: ", up to lvl ",
    rotationUpToLvlSuffix: "",
    rotationEmpty: "Rotation isn't cached yet - it will populate after the first Riot API cycle.",
    clashSub: "League of Legends • Clash Tournaments",
    clashTitle: "🏆 Upcoming Clash Schedule",
    clashReg: "Lock-in:",
    clashStart: "Start:",
    clashEmpty:
      "No upcoming Clash tournaments on Riot's schedule right now. Once a new phase opens, the bot will create a Discord event automatically.",
    composerPlaceholder: "Message #patchpulse",
  },
  features: {
    heading: "What the bot actually does on your server",
    sub: "Three everyday jobs for a gaming Discord server: zero spam, zero ads, and no clunky web dashboards.",
    spotlightTitle: "Game updates turned into clean, readable cards",
    spotlightCopy:
      "Whenever League of Legends, VALORANT, Overwatch 2, Deadlock, CS2, or Dota 2 drops an update, the bot posts a structured summary instead of a raw wall of text. Long changelogs stay compact with a «Read more» popup.",
    spotlightMuted:
      "Filter League news to major patches & dev blogs, enable auto-threads for discussion, and ping a role.",
    spotlightImgAlt: "Update card layout structure",
    clashTitle: "Tournament team signups without chat chaos",
    clashCopy:
      "Automatically schedules Discord events for League of Legends Clash tournaments and reminds players before lock-in. Run /clash_lfg to post an interactive card where teammates claim lanes in one click.",
    miniClashAria: "Mini preview of Clash squad signup card",
    miniClashChip: "🔊 Clash-Voice · Auto-event",
    miniClashCountPrefix: "Filled",
    miniClashCountSuffix: "/5 · Lock-in reminder enabled",
    miniClashOpenFull: "Open full card ↑",
    defaultMiniCup: "Bandle City Cup · Day 1",
    voiceTitle: "Voice chat text-to-speech when your mic is off",
    voiceCopy:
      "Dead mic or playing late at night? Send the bot a DM and it joins your voice channel to read your message in ~1 second, automatically switching English and Russian voices.",
    privacyTitle: "Server status, free champions & privacy",
    privacyCopy:
      "Check live League server outages with /status and weekly free champions with /rotation. Voice message texts are never written to disk or logs.",
  },
  tts: {
    heading: "Voice TTS without cluttering text channels",
    sub: "Send messages privately in DMs and the bot speaks them in your voice channel. Preview how each available voice sounds.",
    steps: [
      {
        title: "1. DM the bot or run /say",
        body: "Just be connected to a voice channel on a server that has PatchPulse.",
      },
      {
        title: "2. Automatic text cleanup",
        body: "Long URLs become a short spoken word, raw mention tags are stripped, and custom emoji names are read naturally.",
      },
      {
        title: "3. Smart language switching",
        body: "Set to Svetlana and typed «push mid»? Jenny reads the English callout, and Svetlana returns for Russian lines.",
      },
      {
        title: "4. Queued & polite",
        body: "Back-to-back messages queue cleanly without cutting each other off. /stop interrupts instantly, and the bot leaves empty channels automatically.",
      },
    ],
    waveAlt: "Voice audio waveform",
    baseVoiceLabel: "Base voice (/voice)",
    playSample: "Listen to voice",
    stopSample: "Stop",
    loadingSample: "Loading…",
    sampleUnavailable: "Voice sample temporarily unavailable",
  },
  commands: {
    heading: "Commands",
    sub: "13 slash commands in Discord plus direct voice playback through DMs.",
    filterAria: "Filter commands by category",
    filters: {
      all: "All",
      games: "Games",
      clash: "Clash",
      tts: "Voice",
      admin: "Admin",
    },
    roles: {
      admin: "Admin",
      all: "Everyone",
      server: "Server",
    },
    descriptions: {
      "/setup":
        "Server-wide settings: ping roles, TTS access role, auto-threads, and server language.",
      "/game":
        "Bind or unbind news channels per game (/game lol, valorant, overwatch, deadlock, cs2, dota2, list) and Clash voice.",
      "/language":
        "Switch bot language and Riot API locale (English / Russian) per Discord server.",
      "/news": "Manually poll or repost the latest updates for a specific game.",
      "/health": "Uptime, feed health, and an inline refresh button in an ephemeral reply.",
      "/status": "Live League of Legends server status with a direct Riot Status link.",
      "/rotation": "Weekly free LoL champions - both standard and new-player pools.",
      "/clash": "Upcoming Clash tournaments with automatic local timezone conversion.",
      "/clash_lfg": "Interactive 5-role signup card for Top, Jungle, Mid, Bot, and Support.",
      "/say": "Speak a phrase in your current voice channel.",
      "/voice": "Pick your personal TTS voice: Dmitry, Svetlana, Christopher, or Jenny.",
      "/stop": "Immediately stop playback and clear the voice queue.",
      "/leave": "Disconnect the bot from the voice channel.",
    },
  },
  changelog: {
    heading: "Changelog",
    sub: "What shipped in recent releases.",
    latestDate: "Dec 15, 2026",
    latestTag: "Release 0.7.0 · New games & refactor",
    latestTitle: "Dota 2, Overwatch 2, VALORANT, /game command & core refactoring",
    latestP1:
      "Added patch notes and news feeds for three more games: Dota 2, VALORANT, and Overwatch 2 (combining official Blizzard patch notes with Steam). Per-game channel binding moved to a dedicated /game command, keeping /setup focused on server-wide options.",
    latestP2:
      "We also completed a broad under-the-hood refactor: unified network and feed handling, removed redundant requests, localized error replies per server, and sped up site loading. The bot is cleaner, faster, and ready for future games.",
    archive: [
      {
        date: "Dec 14, 2026",
        cat: "Localization",
        title: "Per-server language switching (/language) & English by default",
        summary:
          "PatchPulse defaults to English out of the box, while any server admin can switch to Russian anytime via /language or /setup.",
        details:
          "Switching the language updates bot replies, localized news feeds, Riot server status translations, and champion names in /rotation.",
      },
      {
        date: "Dec 13, 2026",
        cat: "Patch Notes",
        title: "Hero & map change grouping for Steam news",
        summary:
          "Deadlock, CS2, and Dota 2 patch sections get native headings, and consecutive tweaks for the same hero or map are grouped cleanly together.",
        details:
          "Truncated lists drop trailing orphan headings and open the complete notes via «Read more».",
      },
      {
        date: "Dec 13, 2026",
        cat: "Interface",
        title: "Interactive cards & persistent /clash_lfg rosters",
        summary:
          "Upgraded to modular Discord Components v2 cards: each Clash lane has its own inline button, and active rosters survive bot restarts.",
        details:
          "Added an inline Refresh button to /status and /health so repeated checks update in place without spamming the channel.",
      },
      {
        date: "Dec 12, 2026",
        cat: "Voice · TTS",
        title: "~1.2s speech start instead of 10s+",
        summary:
          "Eliminated the long network stall before voice playback and fixed mid-sentence voice switching on long messages.",
        details:
          "Switched audio streaming to clean high-bitrate mono so queued callouts never clip or drop early.",
      },
      {
        date: "Dec 12, 2026",
        cat: "Release 0.6.0",
        title: "Updated LoL rotation schema & per-game news reset",
        summary:
          "Restored free champion rotations after Riot changed the API schema (standard pool + new-player pool).",
        details:
          "Added deduplication safeguards and per-game feed reset so admins can repost one game without touching other channels.",
      },
    ],
  },
  install: {
    heading: "Add to your server",
    sub: "No web dashboard required - full setup takes under a minute right inside Discord.",
    step1: "Open the invite link on the right and choose your server.",
    step2Before: "Bind game channels with /game and server options with ",
    step2After: ".",
    step3: "Hop into a voice channel and DM the bot - TTS works right away.",
    authSub: "Official Discord OAuth2 authorization",
    perm1: "Post patch cards and discussion threads",
    perm2: "Create and update scheduled Clash events",
    perm3: "Join voice channels and stream speech audio",
    addBtn: "Add to Server ↗",
    copyBtn: "Copy invite link",
    copiedBtn: "Copied ✓",
    copyErrBtn: "Copy failed",
  },
  footer: {
    addDiscord: "Add to Discord",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    termsParagraphs: [
      { strong: "Last updated:", text: "December 15, 2026" },
      {
        strong: "1. Acceptance.",
        text: "By inviting or using PatchPulse Bot on Discord, you agree to these Terms of Service.",
      },
      {
        strong: "2. Functionality.",
        text: "The bot delivers official updates for League of Legends, VALORANT, Overwatch 2, Counter-Strike 2, Deadlock, and Dota 2, Clash tournament schedules, game server status, and real-time voice TTS.",
      },
      {
        strong: "3. Acceptable use.",
        text: "You may not use the bot for spam, abuse, circumventing Discord limits, or violating server rules.",
      },
      {
        strong: "4. Disclaimer.",
        text: "The bot is provided «AS IS» without warranties. Availability depends on third-party platforms (Discord, Riot Games, Blizzard, Steam, speech synthesis).",
      },
    ],
    privacyParagraphs: [
      { strong: "Last updated:", text: "December 15, 2026" },
      {
        strong: "Discord identifiers:",
        text: "Guild, channel, role, and user IDs are stored strictly to deliver game updates, check voice permissions, and remember your chosen TTS voice.",
      },
      {
        strong: "TTS messages:",
        text: "Processed in real time in memory and never persisted to disk or logs.",
      },
      {
        strong: "Data removal:",
        text: "Server configuration is automatically deleted when the bot is permanently removed from your server.",
      },
    ],
  },
};
