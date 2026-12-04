import type { GameId, Language } from '../../shared/types';

export interface Translations {
  appName: string;
  tagline: string;
  loadingCafe: string;
  welcomeTitle: string;
  welcomeSub: string;
  nicknameLabel: string;
  nicknamePlaceholder: string;
  chooseAvatar: string;
  enterCafe: string;
  savedProfiles: string;
  orCreateNew: string;
  navHome: string;
  navGames: string;
  navLeaderboard: string;
  navProfile: string;
  navSettings: string;
  heroHeadline: string;
  heroSub: string;
  playBotBtn: string;
  passAndPlayBtn: string;
  browseGamesBtn: string;
  featuredGames: string;
  recentMatches: string;
  noRecentMatches: string;
  level: string;
  points: string;
  wins: string;
  gamesPlayed: string;
  winRate: string;
  games: Record<GameId, { name: string; desc: string; players: string }>;
  selectModeTitle: string;
  vsComputer: string;
  local2pMode: string;
  player2Label: string;
  player2Placeholder: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  dominoModeLabel: string;
  mode2p: string;
  mode4pSolo: string;
  mode4pTeams: string;
  targetScore: string;
  startNow: string;
  leaveTable: string;
  restartMatch: string;
  teamA: string;
  teamB: string;
  botLabel: string;
  yourTurn: string;
  waitingForTurn: string;
  playerTurnNamed: string;
  drawTile: string;
  passTurn: string;
  boneyard: string;
  round: string;
  score: string;
  target: string;
  playLeft: string;
  playRight: string;
  selectTileHint: string;
  rollDice: string;
  bearOff: string;
  basraBonus: string;
  captured: string;
  basras: string;
  deckLeft: string;
  nextRound: string;
  roundSummary: string;
  dominoWinReason: string;
  blockedWinReason: string;
  roundDrawReason: string;
  remainingPips: string;
  // Privacy pass-and-play curtain
  passDeviceTitle: string;
  passDeviceSub: string;
  revealHandBtn: string;
  // Results
  victoryTitle: string;
  defeatTitle: string;
  drawTitle: string;
  localWinTitle: string;
  pointsEarned: string;
  xpEarned: string;
  playAgain: string;
  backToHome: string;
  // Profile & Leaderboard
  profileTitle: string;
  editProfile: string;
  saveChanges: string;
  savedLabel: string;
  switchProfile: string;
  createAnotherProfile: string;
  matchHistory: string;
  leaderboardTitle: string;
  refresh: string;
  rank: string;
  player: string;
  won: string;
  lost: string;
  draw: string;
  vsBot: string;
  local2pShort: string;
  // Settings & Radio
  settingsTitle: string;
  languageLabel: string;
  soundMute: string;
  sfxVolume: string;
  ambienceVolume: string;
  musicVolume: string;
  lowPowerMode: string;
  lowPowerDesc: string;
  hapticsLabel: string;
  signOut: string;
  radioTitle: string;
  radioShort: string;
  radioArtistTrack: string;
  radioTapToPlay: string;
  radioMissingFile: string;
  play: string;
  pause: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appName: 'قهوة دولا',
    tagline: 'ألعاب القهوة المصري الأصيلة — تعمل بدون إنترنت',
    loadingCafe: 'بنجهّز الترابيزة والشاي بالنعناع...',
    welcomeTitle: 'أهلاً بك في قهوة دولا',
    welcomeSub: 'أنشئ ملفك المحلي أو اختر حسابك المحفوظ للعب ضد الكمبيوتر أو مع صديق على نفس الجهاز',
    nicknameLabel: 'الاسم المستعار',
    nicknamePlaceholder: 'مثال: المعلم صابر',
    chooseAvatar: 'اختر صورتك',
    enterCafe: 'ادخل القهوة',
    savedProfiles: 'حساباتك المحفوظة',
    orCreateNew: 'أو أنشئ حساب جديد',
    navHome: 'الرئيسية',
    navGames: 'الألعاب',
    navLeaderboard: 'المتصدرين',
    navProfile: 'ملفي',
    navSettings: 'الإعدادات',
    heroHeadline: 'ترابيزة القهوة المصري في جيبك',
    heroSub: 'دومينو، طاولة، بصرة، أربعة على التوالي، وإكس أو بقواعد مصرية مظبوطة ضد الذكاء الاصطناعي أو لاعبين على نفس الجهاز.',
    playBotBtn: 'دومينو ضد الكمبيوتر',
    passAndPlayBtn: 'لاعبان على نفس الجهاز',
    browseGamesBtn: 'إعداد الترابيزة',
    featuredGames: 'ألعاب القهوة',
    recentMatches: 'آخر الماتشات',
    noRecentMatches: 'مفيش ماتشات مسجلة لسه — ابدأ أول دور!',
    level: 'المستوى',
    points: 'النقاط',
    wins: 'الفوز',
    gamesPlayed: 'المباريات',
    winRate: 'نسبة الفوز',
    games: {
      dominoes: {
        name: 'الدومينو المصري',
        desc: 'سحب، باص، قفلة، وحساب النقاط لـ 2 أو 4 لاعبين فردي أو فرق.',
        players: 'كمبيوتر (2 أو 4) · لاعبان محلياً',
      },
      tawla: {
        name: 'الطاولة البلدي',
        desc: 'نرد حقيقي، ضرب البق، الحبس، ولمّ القشاط لحد الفوز أو المارس.',
        players: 'كمبيوتر · لاعبان محلياً',
      },
      basra: {
        name: 'البصرة',
        desc: 'تجميع الأرقام، الولد، السبعة الكومي، وأحلى بصرة بـ 10 نقط.',
        players: 'كمبيوتر · لاعبان محلياً',
      },
      connect4: {
        name: 'أربعة على التوالي',
        desc: 'رصّ القروش الخشب والذهب واعمل صف من أربعة قبل خصمك.',
        players: 'كمبيوتر · لاعبان محلياً',
      },
      tictactoe: {
        name: 'إكس أو (XO)',
        desc: 'ماتش سريع من جولات قصيرة على الترابيزة الخشب.',
        players: 'كمبيوتر · لاعبان محلياً',
      },
    },
    selectModeTitle: 'إعداد الترابيزة',
    vsComputer: 'ضد الكمبيوتر',
    local2pMode: 'لاعبان (نفس الجهاز)',
    player2Label: 'اسم اللاعب الثاني',
    player2Placeholder: 'مثال: الأسطى كريم',
    difficulty: 'مستوى الذكاء الاصطناعي',
    easy: 'سهل',
    medium: 'متوسط',
    hard: 'معلم (صعب)',
    dominoModeLabel: 'نظام الدومينو',
    mode2p: 'لاعبان (سحب)',
    mode4pSolo: '4 لاعبين (فردي ضد الكمبيوتر)',
    mode4pTeams: '4 لاعبين (فرق 2 ضد 2)',
    targetScore: 'هدف الفوز',
    startNow: 'ابدأ اللعب',
    leaveTable: 'غادر الترابيزة',
    restartMatch: 'إعادة الدور',
    teamA: 'فريق أ',
    teamB: 'فريق ب',
    botLabel: 'كمبيوتر',
    yourTurn: 'دورك الآن',
    waitingForTurn: 'دور الخصم...',
    playerTurnNamed: 'دور',
    drawTile: 'اسحب ورقة',
    passTurn: 'باص (دقّ)',
    boneyard: 'السحبة',
    round: 'الجولة',
    score: 'النقاط',
    target: 'الهدف',
    playLeft: 'حط شمال',
    playRight: 'حط يمين',
    selectTileHint: 'اختر بلاطة من إيدك أو اسحبها للترابيزة',
    rollDice: 'ارمي الزهر',
    bearOff: 'لمّ برّه',
    basraBonus: 'بصرة! +10',
    captured: 'المأكول',
    basras: 'البصرات',
    deckLeft: 'في الكوتشينة',
    nextRound: 'الجولة اللي بعدها',
    roundSummary: 'ملخص الجولة',
    dominoWinReason: 'دومينو! خلّص كل البلاط',
    blockedWinReason: 'القهوة قفلت! أقل مجموع نقاط كسب',
    roundDrawReason: 'قفلة متعادلة — مفيش نقاط',
    remainingPips: 'البلاط المتبقي',
    passDeviceTitle: 'ناوِل الجهاز لـ',
    passDeviceSub: 'تأكد أن اللاعب الآخر لا ينظر للشاشة قبل كشف أوراقك',
    revealHandBtn: 'اكشف ورقي والعب',
    victoryTitle: 'مبروك يا معلم! كسبت الماتش',
    defeatTitle: 'هارد لك! الدور الجاي ليك',
    drawTitle: 'تعادل مشرف!',
    localWinTitle: 'مبروك الفوز يا معلم!',
    pointsEarned: 'نقاط مضافة',
    xpEarned: 'خبرة مضافة',
    playAgain: 'العب تاني',
    backToHome: 'رجوع للقهوة',
    profileTitle: 'ملف المعلم',
    editProfile: 'تعديل البيانات',
    saveChanges: 'حفظ',
    savedLabel: 'تم الحفظ',
    switchProfile: 'تبديل الحساب',
    createAnotherProfile: 'حساب جديد',
    matchHistory: 'سجل المباريات',
    leaderboardTitle: 'قائمة أبطال القهوة',
    refresh: 'تحديث',
    rank: 'الترتيب',
    player: 'اللاعب',
    won: 'فوز',
    lost: 'خسارة',
    draw: 'تعادل',
    vsBot: 'ضد الكمبيوتر',
    local2pShort: 'لاعبان محلياً',
    settingsTitle: 'إعدادات القهوة',
    languageLabel: 'اللغة',
    soundMute: 'كتم مؤثرات اللعب',
    sfxVolume: 'صوت اللعب والدومينو',
    ambienceVolume: 'أجواء القهوة',
    musicVolume: 'صوت أم كلثوم',
    lowPowerMode: 'وضع توفير الأداء (للموبايلات الضعيفة)',
    lowPowerDesc: 'يقلل المؤثرات الثقيلة والضبابية لسرعة أعلى',
    hapticsLabel: 'الاهتزاز عند اللعب',
    signOut: 'تبديل اللاعب / خروج',
    radioTitle: 'راديو القهوة — أم كلثوم',
    radioShort: 'أم كلثوم',
    radioArtistTrack: 'كوكب الشرق أم كلثوم — سهرة القهوة',
    radioTapToPlay: 'اضغط تشغيل لسماع أم كلثوم',
    radioMissingFile: 'ملف الصوت غير موجود بعد',
    play: 'تشغيل',
    pause: 'إيقاف',
  },
  en: {
    appName: 'DULA Games',
    tagline: 'Authentic Egyptian Baladi Café — Offline Ready',
    loadingCafe: 'Preparing the walnut table & fresh mint tea...',
    welcomeTitle: 'Welcome to DULA Café',
    welcomeSub: 'Create a local profile or pick a saved seat to play vs smart bots or 2 players on one device',
    nicknameLabel: 'Nickname',
    nicknamePlaceholder: 'e.g. Maestro Saber',
    chooseAvatar: 'Choose Avatar',
    enterCafe: 'Enter Café',
    savedProfiles: 'Saved Profiles',
    orCreateNew: 'Or create a new profile',
    navHome: 'Home',
    navGames: 'Games',
    navLeaderboard: 'Leaders',
    navProfile: 'Profile',
    navSettings: 'Settings',
    heroHeadline: 'The Cairo Café Table in Your Pocket',
    heroSub: 'Authentic Egyptian Dominoes, Tawla, Basra, Connect Four & Tic-Tac-Toe — play solo vs Maestro AI or pass-and-play with a friend.',
    playBotBtn: 'Dominoes vs Computer',
    passAndPlayBtn: '2 Players (Same Device)',
    browseGamesBtn: 'Table Setup',
    featuredGames: 'Café Games',
    recentMatches: 'Recent Matches',
    noRecentMatches: 'No matches played yet — take a seat and deal!',
    level: 'Level',
    points: 'Points',
    wins: 'Wins',
    gamesPlayed: 'Matches',
    winRate: 'Win Rate',
    games: {
      dominoes: {
        name: 'Egyptian Dominoes',
        desc: 'Authentic dealing, drawing, passing, blocked-table scoring for 2 or 4 players.',
        players: 'vs Bot (2/4P) · Local 2P',
      },
      tawla: {
        name: 'Tawla (Backgammon)',
        desc: 'Classic walnut & mother-of-pearl board with hitting, bar re-entry & bearing off.',
        players: 'vs Bot · Local 2P',
      },
      basra: {
        name: 'Basra Cards',
        desc: 'Number sum captures, Jack sweeps, 7♦ Kommy, and 10-pt Basra clears.',
        players: 'vs Bot · Local 2P',
      },
      connect4: {
        name: 'Connect Four',
        desc: 'Drop brass and crimson discs into the carved café rack to align 4.',
        players: 'vs Bot · Local 2P',
      },
      tictactoe: {
        name: 'Tic-Tac-Toe',
        desc: 'Fast best-of-series rounds etched on inlaid brass and wood.',
        players: 'vs Bot · Local 2P',
      },
    },
    selectModeTitle: 'Table Setup',
    vsComputer: 'vs Computer',
    local2pMode: '2 Players (Same Device)',
    player2Label: 'Player 2 Name',
    player2Placeholder: 'e.g. Kareem',
    difficulty: 'Bot Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Maestro (Hard)',
    dominoModeLabel: 'Dominoes Format',
    mode2p: '2 Players (Draw)',
    mode4pSolo: '4 Players (Solo vs Bots)',
    mode4pTeams: '4 Players (2v2 Teams)',
    targetScore: 'Target Score',
    startNow: 'Start Match',
    leaveTable: 'Leave Table',
    restartMatch: 'Restart',
    teamA: 'Team A',
    teamB: 'Team B',
    botLabel: 'Bot',
    yourTurn: 'Your Turn',
    waitingForTurn: 'Opponent thinking...',
    playerTurnNamed: 'Turn:',
    drawTile: 'Draw Tile',
    passTurn: 'Pass',
    boneyard: 'Boneyard',
    round: 'Round',
    score: 'Score',
    target: 'Target',
    playLeft: 'Place Left',
    playRight: 'Place Right',
    selectTileHint: 'Tap a highlighted tile or drag it to the table',
    rollDice: 'Roll Dice',
    bearOff: 'Bear Off',
    basraBonus: 'BASRA! +10',
    captured: 'Captured',
    basras: 'Basras',
    deckLeft: 'Deck',
    nextRound: 'Next Round',
    roundSummary: 'Round Summary',
    dominoWinReason: 'Domino! Emptied their hand',
    blockedWinReason: 'Blocked table! Lowest pip count wins',
    roundDrawReason: 'Tied blocked round — 0 points',
    remainingPips: 'Remaining Pips',
    passDeviceTitle: 'Pass device to',
    passDeviceSub: 'Make sure the other player is not looking before revealing your hand',
    revealHandBtn: 'Reveal Hand & Play',
    victoryTitle: 'Victory, Maestro!',
    defeatTitle: 'Tough Round — Rematch?',
    drawTitle: 'Honourable Draw!',
    localWinTitle: 'Match Winner!',
    pointsEarned: 'Points Earned',
    xpEarned: 'XP Earned',
    playAgain: 'Play Again',
    backToHome: 'Back to Café',
    profileTitle: 'Player Profile',
    editProfile: 'Edit Profile',
    saveChanges: 'Save',
    savedLabel: 'Saved',
    switchProfile: 'Switch Profile',
    createAnotherProfile: 'New Profile',
    matchHistory: 'Match History',
    leaderboardTitle: 'Café Leaderboard',
    refresh: 'Refresh',
    rank: 'Rank',
    player: 'Player',
    won: 'Won',
    lost: 'Lost',
    draw: 'Draw',
    vsBot: 'vs Bot',
    local2pShort: 'Local 2P',
    settingsTitle: 'Café Settings',
    languageLabel: 'Language',
    soundMute: 'Mute Game Effects',
    sfxVolume: 'Game & Wood Sound Effects',
    ambienceVolume: 'Café Ambience',
    musicVolume: 'Umm Kulthum Volume',
    lowPowerMode: 'Lightweight Mode (Low-End Phones)',
    lowPowerDesc: 'Reduces backdrop blur and particles for smoother FPS',
    hapticsLabel: 'Tactile Vibration',
    signOut: 'Switch Player / Exit',
    radioTitle: 'Café Radio — Umm Kulthum',
    radioShort: 'Umm Kulthum',
    radioArtistTrack: 'Umm Kulthum — Cairo Café Evening',
    radioTapToPlay: 'Tap Play to listen to Umm Kulthum',
    radioMissingFile: 'Audio file not added yet',
    play: 'Play',
    pause: 'Pause',
  },
};
