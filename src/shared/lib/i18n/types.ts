export type Locale = "ru" | "en";

export interface ChangelogArchiveEntry {
  date: string;
  cat: string;
  title: string;
  summary: string;
  details: string;
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  common: {
    close: string;
    botBadge: string;
    youMention: string;
    freeSlot: string;
    taken: string;
    claim: string;
    release: string;
  };
  nav: {
    ariaLabel: string;
    features: string;
    tts: string;
    commands: string;
    blog: string;
    install: string;
    addBot: string;
  };
  theme: {
    buttonAria: string;
    title: string;
    surfaceLabel: string;
    surfaceAuto: string;
    surfaceMaterial: string;
    surfaceLiquid: string;
    surfaceAutoLiquidHint: string;
    surfaceAutoMaterialHint: string;
    modeLabel: string;
    modeAuto: string;
    modeDark: string;
    modeLight: string;
    paletteLabel: string;
    systemMaterialYou: string;
    systemDetected: string;
    systemFallback: string;
    customColor: string;
  };
  opening: {
    tagLivePrefix: string;
    tagDemo: string;
    h1: string;
    copy: string;
    addDiscord: string;
    commandsBtn: string;
    setupHint: string;
    serversLabel: string;
    factSourcesOk: string;
    factSourcesFail: string;
    factNoLogsCap: string;
  };
  preview: {
    ariaLabel: string;
    tabsAriaLabel: string;
    tabNews: string;
    hintAutoPost: string;
    slashUsedBy: string;
    botDataPrefix: string;
    demoMode: string;
    truncatedHint: string;
    readMore: string;
    openOriginal: string;
    emptyNewsPrefix: string;
    emptyNewsSuffix: string;
    coverAltFallback: string;
    lfgSubPrefix: string;
    lfgDefaultCup: string;
    lfgFullMsg: string;
    lfgHintBefore: string;
    lfgHintStrong: string;
    lfgHintAfter: string;
    lfgLeave: string;
    statusRegionPrefix: string;
    statusAlertsPrefix: string;
    statusAllOk: string;
    statusRiotLink: string;
    statusNoIncidents: string;
    statusUpdated: string;
    statusRefreshing: string;
    statusRefresh: string;
    statusRateLimited: string;
    statusFetchError: string;
    statusNetworkError: string;
    rotationTitle: string;
    rotationMainPool: string;
    rotationNewPlayers: string;
    rotationUpToLvlPrefix: string;
    rotationUpToLvlSuffix: string;
    rotationEmpty: string;
    clashSub: string;
    clashTitle: string;
    clashReg: string;
    clashStart: string;
    clashEmpty: string;
    composerPlaceholder: string;
  };
  features: {
    heading: string;
    sub: string;
    spotlightTitle: string;
    spotlightCopy: string;
    spotlightMuted: string;
    spotlightImgAlt: string;
    clashTitle: string;
    clashCopy: string;
    miniClashAria: string;
    miniClashChip: string;
    miniClashCountPrefix: string;
    miniClashCountSuffix: string;
    miniClashOpenFull: string;
    defaultMiniCup: string;
    voiceTitle: string;
    voiceCopy: string;
    privacyTitle: string;
    privacyCopy: string;
  };
  tts: {
    heading: string;
    sub: string;
    steps: readonly { title: string; body: string }[];
    waveAlt: string;
    baseVoiceLabel: string;
    playSample: string;
    stopSample: string;
    loadingSample: string;
    sampleUnavailable: string;
  };
  commands: {
    heading: string;
    sub: string;
    filterAria: string;
    filters: Record<"all" | "games" | "clash" | "tts" | "admin", string>;
    roles: Record<"admin" | "all" | "server", string>;
    descriptions: Record<string, string>;
  };
  changelog: {
    heading: string;
    sub: string;
    latestDate: string;
    latestTag: string;
    latestTitle: string;
    latestP1: string;
    latestP2: string;
    archive: readonly ChangelogArchiveEntry[];
  };
  install: {
    heading: string;
    sub: string;
    step1: string;
    step2Before: string;
    step2After: string;
    step3: string;
    authSub: string;
    perm1: string;
    perm2: string;
    perm3: string;
    addBtn: string;
    copyBtn: string;
    copiedBtn: string;
    copyErrBtn: string;
  };
  footer: {
    addDiscord: string;
    terms: string;
    privacy: string;
    termsTitle: string;
    privacyTitle: string;
    termsParagraphs: readonly { strong: string; text: string }[];
    privacyParagraphs: readonly { strong: string; text: string }[];
  };
}
