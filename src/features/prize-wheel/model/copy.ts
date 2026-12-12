import type { Lang } from './sectors';

/** Screen copy for the prize wheel, three languages. */
export const WHEEL_COPY: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    balance: string;
    freeSpins: string;
    spin: string;
    spinFree: string;
    free: string;
    spinning: string;
    topUp: string;
    notEnough: string;
    odds: string;
    oddsTitle: string;
    oddsNote: string;
    close: string;
    unavailable: string;
    error: string;
    // result
    winTitle: string;
    twaText: string;
    freeTitle: string;
    freeText: string;
    emptyTitle: string;
    emptyText: string;
    promoTitle: string;
    promoText: string;
    promoCode: string;
    copy: string;
    copied: string;
    writeChat: string;
    later: string;
    again: string;
    chatDraft: string;
    winnersTitle: string;
    canWin: string;
    myPrizes: string;
    myPrizesEmpty: string;
    credited: string;
    codeUsed: string;
  }
> = {
  ru: {
    title: 'Колесо удачи',
    subtitle: 'Крутите колесо и выигрывайте ценные призы!',
    balance: 'Баланс',
    freeSpins: 'Бесплатных прокруток',
    spin: 'Крутить',
    spinFree: 'Крутить бесплатно',
    free: 'бесплатно',
    spinning: 'Крутится…',
    topUp: 'Пополнить TWA',
    notEnough: 'Недостаточно TWA для прокрутки',
    odds: 'Шансы призов',
    oddsTitle: 'Шансы призов',
    oddsNote: 'Приз определяет сервер в момент прокрутки — повлиять на результат нельзя.',
    close: 'Закрыть',
    unavailable: 'Колесо скоро заработает. Загляните чуть позже.',
    error: 'Не удалось прокрутить. Проверьте интернет и попробуйте ещё раз — TWA не списаны.',
    winTitle: 'Поздравляем!',
    twaText: 'Уже на вашем балансе',
    freeTitle: 'Бесплатная прокрутка!',
    freeText: 'Следующая прокрутка — за наш счёт',
    emptyTitle: 'Почти получилось',
    emptyText: 'В этот раз без приза. Попробуйте ещё раз!',
    promoTitle: 'Вы выиграли!',
    promoText: 'Отправьте промокод менеджеру в чат — он оформит ваш приз.',
    promoCode: 'Ваш промокод',
    copy: 'Скопировать',
    copied: 'Скопировано',
    writeChat: 'Написать в чат',
    later: 'Позже',
    again: 'Крутить ещё',
    chatDraft: 'Здравствуйте! Мой выигрыш в Колесе удачи: {prize}.\nПромокод: {code}',
    winnersTitle: 'Сейчас выигрывают',
    canWin: 'Можно выиграть',
    myPrizes: 'Мои призы',
    myPrizesEmpty: 'Здесь появятся ваши выигрыши. Крутите колесо!',
    credited: 'Зачислено на баланс',
    codeUsed: 'Приз получен',
  },
  uk: {
    title: 'Колесо удачі',
    subtitle: 'Крутіть колесо та вигравайте цінні призи!',
    balance: 'Баланс',
    freeSpins: 'Безкоштовних прокруток',
    spin: 'Крутити',
    spinFree: 'Крутити безкоштовно',
    free: 'безкоштовно',
    spinning: 'Крутиться…',
    topUp: 'Поповнити TWA',
    notEnough: 'Недостатньо TWA для прокрутки',
    odds: 'Шанси призів',
    oddsTitle: 'Шанси призів',
    oddsNote: 'Приз визначає сервер у момент прокрутки — вплинути на результат неможливо.',
    close: 'Закрити',
    unavailable: 'Колесо скоро запрацює. Загляньте трохи пізніше.',
    error: 'Не вдалося прокрутити. Перевірте інтернет і спробуйте ще раз — TWA не списано.',
    winTitle: 'Вітаємо!',
    twaText: 'Вже на вашому балансі',
    freeTitle: 'Безкоштовна прокрутка!',
    freeText: 'Наступна прокрутка — за наш рахунок',
    emptyTitle: 'Майже вийшло',
    emptyText: 'Цього разу без призу. Спробуйте ще раз!',
    promoTitle: 'Ви виграли!',
    promoText: 'Надішліть промокод менеджеру в чат — він оформить ваш приз.',
    promoCode: 'Ваш промокод',
    copy: 'Скопіювати',
    copied: 'Скопійовано',
    writeChat: 'Написати в чат',
    later: 'Пізніше',
    again: 'Крутити ще',
    chatDraft: 'Вітаю! Мій виграш у Колесі удачі: {prize}.\nПромокод: {code}',
    winnersTitle: 'Зараз виграють',
    canWin: 'Можна виграти',
    myPrizes: 'Мої призи',
    myPrizesEmpty: 'Тут з’являться ваші виграші. Крутіть колесо!',
    credited: 'Зараховано на баланс',
    codeUsed: 'Приз отримано',
  },
  en: {
    title: 'Wheel of Fortune',
    subtitle: 'Spin the wheel and win great prizes!',
    balance: 'Balance',
    freeSpins: 'Free spins',
    spin: 'Spin',
    spinFree: 'Spin for free',
    free: 'for free',
    spinning: 'Spinning…',
    topUp: 'Top up TWA',
    notEnough: 'Not enough TWA to spin',
    odds: 'Prize odds',
    oddsTitle: 'Prize odds',
    oddsNote:
      'The prize is drawn on the server at the moment you spin — the result cannot be changed.',
    close: 'Close',
    unavailable: 'The wheel is launching soon. Please check back a bit later.',
    error: 'Could not spin. Check your connection and try again — no TWA was charged.',
    winTitle: 'Congratulations!',
    twaText: 'Already on your balance',
    freeTitle: 'Free spin!',
    freeText: 'Your next spin is on us',
    emptyTitle: 'So close',
    emptyText: 'No prize this time. Try again!',
    promoTitle: 'You won!',
    promoText: 'Send the promo code to our manager in chat to claim your prize.',
    promoCode: 'Your promo code',
    copy: 'Copy',
    copied: 'Copied',
    writeChat: 'Write to chat',
    later: 'Later',
    again: 'Spin again',
    chatDraft: 'Hello! My Wheel of Fortune prize: {prize}.\nPromo code: {code}',
    winnersTitle: 'Winning right now',
    canWin: 'You can win',
    myPrizes: 'My prizes',
    myPrizesEmpty: 'Your wins will show up here. Spin the wheel!',
    credited: 'Added to your balance',
    codeUsed: 'Prize received',
  },
};
