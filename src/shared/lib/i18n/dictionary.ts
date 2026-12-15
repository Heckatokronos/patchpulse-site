import type { Locale } from "./types";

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
    factUptimeDemo: string;
    factUptimeLiveCap: string;
    factUptimeDemoCap: string;
    factGuildsDemo: string;
    factGuildsLiveCap: string;
    factGuildsDemoCap: string;
    factSourcesOk: string;
    factSourcesFail: string;
    factSourcesDemo: string;
    factCyclesPrefix: string;
    factCommandsDemoCap: string;
    factNoLogsTitle: string;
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
    cachedWord: string;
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
    inputLabel: string;
    defaultPhrase: string;
    resultVoiceLabel: string;
    resultTextLabel: string;
    emptyResult: string;
    linkReplacement: string;
    voiceAutoEnFemale: string;
    voiceAutoEnMale: string;
    voiceAutoRuFemale: string;
    voiceAutoRuMale: string;
    voiceSelectedSuffix: string;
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
    detailsBtn: string;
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

export const DICTIONARIES: Record<Locale, Dictionary> = {
  ru: {
    meta: {
      title: "PatchPulse - Патчноуты, Clash и голос для Discord",
      description:
        "PatchPulse - Discord-бот для патчноутов League of Legends, VALORANT, Overwatch 2, Deadlock, Counter-Strike 2 и Dota 2, сбора команд на Clash и быстрой голосовой озвучки.",
    },
    common: {
      close: "Закрыть",
      botBadge: "БОТ",
      youMention: "@Ты",
      freeSlot: "свободно",
      taken: "Занято",
      claim: "Занять",
      release: "Освободить",
    },
    nav: {
      ariaLabel: "Навигация",
      features: "Функции",
      tts: "Озвучка",
      commands: "Команды",
      blog: "Обновления",
      install: "Установка",
      addBot: "Добавить бота",
    },
    theme: {
      buttonAria: "Настройки темы, Material You и Liquid Glass",
      title: "Внешний вид",
      surfaceLabel: "Стиль (iOS Liquid Glass / Material)",
      surfaceAuto: "Авто",
      surfaceMaterial: "Material",
      surfaceLiquid: "Liquid",
      surfaceAutoLiquidHint: "Определено Apple-устройство → Liquid Glass",
      surfaceAutoMaterialHint: "Автовыбор по системе → Material You",
      modeLabel: "Режим",
      modeAuto: "Авто",
      modeDark: "Тёмная",
      modeLight: "Светлая",
      paletteLabel: "Цветовая палитра (Material You)",
      systemMaterialYou: "Системный акцент (Android / ОС)",
      systemDetected: "Определён системный цвет:",
      systemFallback: "Браузер не передал акцент - используется PatchPulse Teal",
      customColor: "Свой цвет",
    },
    opening: {
      tagLivePrefix: "Онлайн · аптайм",
      tagDemo: "Бесплатный Discord-бот",
      h1: "Discord-бот для обновлений игр, сбора команд и озвучки в войсе",
      copy: "Сам присылает короткие карточки с обновлениями League of Legends, VALORANT, Overwatch 2, Deadlock, CS2 и Dota 2, помогает собрать команду на турниры и читает ваши сообщения голосом в войс-канале, если нет микрофона.",
      addDiscord: "Добавить в Discord",
      commandsBtn: "Все команды",
      setupHint: "Настройка за минуту командой /setup, без регистрации на сайте.",
      factUptimeDemo: "~1.2 сек",
      factUptimeLiveCap: "Работает без сбоев",
      factUptimeDemoCap: "Скорость голосовой озвучки",
      factGuildsDemo: "6 игр",
      factGuildsLiveCap: "Серверов подключено",
      factGuildsDemoCap: "Официальные новости",
      factSourcesOk: "Riot & Steam: OK",
      factSourcesFail: "Riot & Steam: сбой",
      factSourcesDemo: "13 команд",
      factCyclesPrefix: "Проверок обновлений:",
      factCommandsDemoCap: "Команды и озвучка из ЛС",
      factNoLogsTitle: "Без истории",
      factNoLogsCap: "Тексты озвучки не сохраняются",
    },
    preview: {
      ariaLabel: "Живое превью карточек PatchPulse",
      tabsAriaLabel: "Вкладки предпросмотра команд",
      tabNews: "Патчноут",
      hintAutoPost: "автопубликация",
      slashUsedBy: "↳ Игрок использует",
      botDataPrefix: "Данные бота ·",
      demoMode: "Демо-режим",
      truncatedHint: "Показано превью - нажмите «Читать полностью»",
      readMore: "📖 Читать полностью",
      openOriginal: "Открыть оригинал ↗",
      emptyNewsPrefix: "Свежих публикаций по",
      emptyNewsSuffix: "пока нет в кэше бота - обновление подтянется в ближайшем цикле опроса.",
      coverAltFallback: "Обложка обновления",
      lfgSubPrefix: "PatchPulse LFG • Собрано",
      lfgDefaultCup: "Clash: Bandle City Cup (День 1)",
      lfgFullMsg: "✅ Состав укомплектован (5/5)! Удачи в сетке!",
      lfgHintBefore: "Нажмите ",
      lfgHintStrong: "Занять",
      lfgHintAfter: " справа от роли, чтобы примерить карточку (локальная песочница).",
      lfgLeave: "Покинуть состав",
      statusRegionPrefix: "League of Legends • Регион",
      statusAlertsPrefix: "🔴 Активных уведомлений:",
      statusAllOk: "✅ Серверы работают штатно",
      statusRiotLink: "Статус Riot ↗",
      statusNoIncidents: "Активных инцидентов и технических работ сейчас нет.",
      statusUpdated: "Обновлено",
      statusRefreshing: "Обновляю…",
      statusRefresh: "🔄 Обновить",
      statusRateLimited: "Слишком частые запросы - попробуйте через минуту",
      statusFetchError: "Не удалось обновить данные",
      statusNetworkError: "Нет связи с сервером",
      rotationTitle: "🔄 Бесплатная ротация чемпионов",
      rotationMainPool: "Основной пул",
      rotationNewPlayers: "Для новичков",
      rotationUpToLvlPrefix: ", до ",
      rotationUpToLvlSuffix: " ур.",
      rotationEmpty:
        "Ротация ещё не загружена в кэш - появится после первого цикла опроса Riot API.",
      clashSub: "League of Legends • Турниры Clash",
      clashTitle: "🏆 Ближайшее расписание Clash",
      clashReg: "Регистрация:",
      clashStart: "Старт:",
      clashEmpty:
        "Сейчас в расписании Riot нет предстоящих турниров Clash. Как только появится новая фаза, бот сам создаст событие и пришлёт анонс.",
      composerPlaceholder: "Написать в #patchpulse",
    },
    features: {
      heading: "Что именно делает бот на вашем сервере",
      sub: "Три повседневные задачи игрового Discord-сервера: без спама, рекламы и сложных веб-панелей.",
      spotlightTitle: "Обновления игр в коротких понятных карточках",
      spotlightCopy:
        "Когда в League of Legends, VALORANT, Overwatch 2, Deadlock, CS2 или Dota 2 выходит обновление, бот сам присылает в канал аккуратную сводку изменений вместо полотна сырого текста. Длинные списки правок не забивают чат, полный текст открывается по кнопке «Подробнее».",
      spotlightMuted:
        "Можно оставить только важные игровые обновления, включить авто-ветки для обсуждения и упоминание нужной роли.",
      spotlightImgAlt: "Структура карточки обновления",
      cachedWord: "в кэше",
      clashTitle: "Сбор команды на турниры без хаоса в чате",
      clashCopy:
        "Бот заранее создаёт события в расписании Discord для турниров Clash в League of Legends и напоминает о старте. Чтобы не искать игроков по чату, команда /clash_lfg создаёт карточку, где каждый занимает свою роль в один клик.",
      miniClashAria: "Мини-превью карточки сбора команды в Discord",
      miniClashChip: "🔊 Clash-Voice · Автособытие",
      miniClashCountPrefix: "Собрано",
      miniClashCountSuffix: "/5 · Напоминание перед стартом",
      miniClashOpenFull: "Открыть полную карточку ↑",
      defaultMiniCup: "Bandle City Cup · День 1",
      voiceTitle: "Озвучка текста в голосовом канале",
      voiceCopy:
        "Сел микрофон или поздно ночью нельзя говорить? Напишите боту в личные сообщения, он зайдёт в ваш голосовой канал и прочитает фразу за секунду. Английские слова сам озвучит английским голосом.",
      privacyTitle: "Статус серверов, ротация и приватность",
      privacyCopy:
        "Команда /status показывает сбои серверов LoL, а /rotation выводит бесплатных чемпионов недели. Тексты голосовых сообщений нигде не записываются.",
    },
    tts: {
      heading: "Голосовая озвучка без лишних сообщений в чате",
      sub: "Вы пишете боту в личку, а он говорит за вас в голосовом канале. Послушайте, как звучат доступные голоса.",
      steps: [
        {
          title: "1. Напиши в ЛС или вызови /say",
          body: "Главное - уже сидеть в голосовом канале на сервере, где добавлен бот.",
        },
        {
          title: "2. Текст чистится сам",
          body: "Длинные ссылки заменяются коротким «ссылка», теги упоминаний исчезают, а названия кастомных эмодзи читаются вслух.",
        },
        {
          title: "3. Автоподбор языка",
          body: "Стоит Светлана, а ты написал «push mid»? Фразу прочитает Jenny, а русскую реплику снова озвучит Светлана.",
        },
        {
          title: "4. Очередь и тишина",
          body: "Несколько сообщений подряд не перебивают друг друга. Команда /stop обрывает речь мгновенно, а из пустой комнаты бот выходит сам.",
        },
      ],
      waveAlt: "Звуковая волна",
      baseVoiceLabel: "Базовый голос (/voice)",
      inputLabel: "Проверь свою фразу",
      defaultPhrase: "Good game <@123456> <:pepe_happy:99> https://example.com",
      resultVoiceLabel: "Голос:",
      resultTextLabel: "Озвучит:",
      emptyResult: "(пусто)",
      linkReplacement: "ссылка",
      voiceAutoEnFemale: "Jenny (авто EN · женский)",
      voiceAutoEnMale: "Christopher (авто EN · мужской)",
      voiceAutoRuFemale: "Светлана (авто RU · женский)",
      voiceAutoRuMale: "Дмитрий (авто RU · мужской)",
      voiceSelectedSuffix: "(выбранный)",
      playSample: "Послушать голос",
      stopSample: "Остановить",
      loadingSample: "Загрузка…",
      sampleUnavailable: "Демо-звук временно недоступен",
    },
    commands: {
      heading: "Команды",
      sub: "13 slash-команд в меню Discord и прямая озвучка через личные сообщения.",
      filterAria: "Фильтр команд по категориям",
      filters: {
        all: "Все",
        games: "Игры",
        clash: "Clash",
        tts: "Голос",
        admin: "Админ",
      },
      roles: {
        admin: "Админ",
        all: "Всем",
        server: "Сервер",
      },
      descriptions: {
        "/setup":
          "Общие настройки сервера: роли для пингов, доступ к TTS, авто-ветки и язык.",
        "/game":
          "Привязка каналов новостей по играм (/game lol, valorant, overwatch, deadlock, cs2, dota2, list) и войса Clash.",
        "/language":
          "Переключение языка бота и данных Riot API (English / Русский) для конкретного сервера.",
        "/news": "Ручная проверка или перевыгрузка последних новостей по выбранной игре.",
        "/health": "Аптайм, доступность источников и кнопка обновления в приватном ответе.",
        "/status": "Статус серверов League of Legends со ссылкой на Riot Status.",
        "/rotation": "Бесплатные чемпионы недели в LoL - основной пул и пул для новичков.",
        "/clash": "Ближайшие турниры Clash с автоматическим переводом времени в твой часовой пояс.",
        "/clash_lfg": "Карточка сбора пятёрки по ролям Top, Jungle, Mid, Bot и Support.",
        "/say": "Зачитать фразу в твоём текущем голосовом канале.",
        "/voice": "Выбор персонального голоса: Дмитрий, Светлана, Christopher или Jenny.",
        "/stop": "Сразу прервать текущую озвучку и очистить очередь.",
        "/leave": "Отключить бота от голосового канала.",
      },
    },
    changelog: {
      heading: "Журнал обновлений",
      sub: "Что поменялось в последних релизах.",
      latestDate: "15 дек 2026",
      latestTag: "Релиз 0.7.0 · Новые игры и рефакторинг",
      latestTitle: "Dota 2, Overwatch 2, VALORANT, команда /game и обновление архитектуры",
      latestP1:
        "Добавили новости и патчноуты сразу для трёх новых игр: Dota 2, VALORANT и Overwatch 2 (официальная страница патчей Blizzard вместе со Steam). Привязку игровых каналов вынесли в удобную команду /game, а в /setup остались только общие настройки сервера.",
      latestP2:
        "Заодно провели большой внутренний рефакторинг: объединили работу с сетью и источниками, убрали повторные запросы, перевели тексты ошибок на язык сервера и ускорили работу сайта. Поддерживать стабильность и подключать новые игры теперь заметно проще.",
      detailsBtn: "Детали →",
      archive: [
        {
          date: "14 дек 2026",
          cat: "Локализация",
          title: "Выбор языка для каждого сервера (/language) и английская версия",
          summary:
            "Бот по умолчанию работает на английском, а любой администратор может переключить свой сервер на русский командой /language или параметром в /setup.",
          details:
            "При смене языка автоматически переключаются ответы бота, ленты новостей, переводы статуса серверов Riot и названия чемпионов в /rotation.",
        },
        {
          date: "13 дек 2026",
          cat: "Патчноуты",
          title: "Группировка изменений по героям в новостях Steam",
          summary:
            "Разделы патчей Deadlock и CS2 теперь выделяются заголовками, а подряд идущие правки одного героя или карты собираются в один блок.",
          details:
            "При обрезке длинного списка больше не остаются висячие заголовки, а полный текст открывается кнопкой «Подробнее».",
        },
        {
          date: "13 дек 2026",
          cat: "Интерфейс",
          title: "Интерактивные карточки и сохранность /clash_lfg",
          summary:
            "Перешли на модульный формат карточек Discord: у каждой роли в Clash своя кнопка прямо в строке, а составы переживают перезапуск бота.",
          details:
            "В /status и /health добавили кнопку «Обновить», чтобы не плодить новые сообщения при повторной проверке.",
        },
        {
          date: "12 дек 2026",
          cat: "Голос · TTS",
          title: "Старт речи за ~1.2 секунды вместо 10+",
          summary:
            "Убрали долгую сетевую паузу перед началом озвучки и случайную смену голоса в середине длинных фраз.",
          details:
            "Перевели вывод в чистый моно-режим с высоким битрейтом речи, реплики в очереди больше не обрываются.",
        },
        {
          date: "12 дек 2026",
          cat: "Релиз 0.6.0",
          title: "Новая схема ротации LoL и раздельный сброс новостей",
          summary:
            "Починили отображение бесплатных чемпионов после смены формата Riot (основной пул + пул для новичков).",
          details:
            "Добавили защиту от дублей и возможность перевыгрузить ленту одной конкретной игры, не трогая остальные каналы.",
        },
      ],
    },
    install: {
      heading: "Добавить на свой сервер",
      sub: "Веб-панель не нужна - вся настройка занимает минуту прямо в Discord.",
      step1: "Открой ссылку справа и выбери нужный сервер.",
      step2Before: "Укажи каналы для игр и Clash одной командой ",
      step2After: ".",
      step3: "Зайди в голосовой канал и напиши боту в ЛС - озвучка заработает сразу.",
      authSub: "Официальная авторизация Discord",
      perm1: "Отправка карточек новостей и веток обсуждения",
      perm2: "Создание и обновление событий Clash",
      perm3: "Вход и воспроизведение речи в голосовых каналах",
      addBtn: "Добавить на сервер ↗",
      copyBtn: "Скопировать ссылку",
      copiedBtn: "Скопировано ✓",
      copyErrBtn: "Не удалось скопировать",
    },
    footer: {
      addDiscord: "Добавить в Discord",
      terms: "Условия использования",
      privacy: "Конфиденциальность",
      termsTitle: "Условия использования (Terms of Service)",
      privacyTitle: "Политика конфиденциальности (Privacy Policy)",
      termsParagraphs: [
        { strong: "Дата обновления:", text: "14 декабря 2026 г." },
        {
          strong: "1. Общие положения.",
          text: "Используя Discord-бота PatchPulse Bot, вы соглашаетесь с настоящими условиями.",
        },
        {
          strong: "2. Назначение Бота.",
          text: "Бот предоставляет уведомления об обновлениях League of Legends, VALORANT, Overwatch 2, Counter-Strike 2, Deadlock и Dota 2, расписании турниров Clash, статусе игровых серверов, а также голосовую озвучку текста (TTS).",
        },
        {
          strong: "3. Ограничения.",
          text: "Запрещается использовать Бота для спама, обхода ограничений Discord или нарушения правил серверов.",
        },
        {
          strong: "4. Отказ от гарантий.",
          text: "Бот предоставляется «как есть» (AS IS). Разработчик не гарантирует бесперебойную работу сторонних сервисов (Discord, Riot Games, Steam, синтез речи).",
        },
      ],
      privacyParagraphs: [
        { strong: "Дата обновления:", text: "14 декабря 2026 г." },
        {
          strong: "Идентификаторы Discord:",
          text: "ID серверов, каналов, ролей и пользователей используются исключительно для доставки уведомлений, проверки доступа к голосовым функциям и сохранения выбранного голоса.",
        },
        {
          strong: "Сообщения TTS:",
          text: "обрабатываются в реальном времени и не сохраняются на диск и в журналы.",
        },
        {
          strong: "Удаление данных:",
          text: "настройки сервера автоматически удаляются при окончательном удалении Бота с сервера.",
        },
      ],
    },
  },

  en: {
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
      factUptimeDemo: "~1.2s",
      factUptimeLiveCap: "Current bot uptime",
      factUptimeDemoCap: "Voice speech start speed",
      factGuildsDemo: "6 games",
      factGuildsLiveCap: "Connected servers",
      factGuildsDemoCap: "Official game feeds",
      factSourcesOk: "Riot & Steam: OK",
      factSourcesFail: "Riot & Steam: issue",
      factSourcesDemo: "13 commands",
      factCyclesPrefix: "Update checks:",
      factCommandsDemoCap: "Slash commands & DM voice",
      factNoLogsTitle: "No history",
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
      cachedWord: "cached",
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
      inputLabel: "Test your message",
      defaultPhrase: "Good game <@123456> <:pepe_happy:99> https://example.com",
      resultVoiceLabel: "Voice:",
      resultTextLabel: "Spoken text:",
      emptyResult: "(empty)",
      linkReplacement: "link",
      voiceAutoEnFemale: "Jenny (auto EN · female)",
      voiceAutoEnMale: "Christopher (auto EN · male)",
      voiceAutoRuFemale: "Svetlana (auto RU · female)",
      voiceAutoRuMale: "Dmitry (auto RU · male)",
      voiceSelectedSuffix: "(selected)",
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
      detailsBtn: "Details →",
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
            "Deadlock and CS2 patch sections now get native headings, and consecutive tweaks for the same hero or map are grouped cleanly together.",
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
      step2Before: "Assign game channels and Clash voice in one command: ",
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
        { strong: "Last updated:", text: "December 14, 2026" },
        {
          strong: "1. Acceptance.",
          text: "By inviting or using PatchPulse Bot on Discord, you agree to these Terms of Service.",
        },
        {
          strong: "2. Functionality.",
          text: "The bot delivers official updates for League of Legends, Counter-Strike 2, and Deadlock, Clash tournament schedules, game server status, and real-time voice TTS.",
        },
        {
          strong: "3. Acceptable use.",
          text: "You may not use the bot for spam, abuse, circumventing Discord limits, or violating server rules.",
        },
        {
          strong: "4. Disclaimer.",
          text: "The bot is provided «AS IS» without warranties. Availability depends on third-party platforms (Discord, Riot Games, Steam, speech synthesis).",
        },
      ],
      privacyParagraphs: [
        { strong: "Last updated:", text: "December 14, 2026" },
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
  },
};
