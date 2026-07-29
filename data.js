/* =========================================================================
   КАТАЛОГ ОФФЕРОВ  —  единственный файл, который нужно править
   -------------------------------------------------------------------------
   Ссылки — боевые, из кабинетов партнёрок. Токен erid вытаскивается из ссылки
   автоматически и печатается в карточке, отдельно вписывать его не нужно.

   Как добавить оффер:
     { cat: 'loans', partner: 'Название', title: 'Что за продукт', url: '...' }
   cat: loans — займы, debit — дебетовые карты, credit — кредитные карты.

   ВАЖНО про тексты: в карточках намеренно нет ставок, лимитов и сроков.
   Их присылает партнёрка по каждому офферу отдельно — пока их нет, писать
   цифры «на глаз» нельзя, это недостоверная реклама. Поле note ниже как раз
   для реального условия, когда оно появится: note: 'Первый займ 0%'.
   ========================================================================= */

/* Телеграм для заявок. Форма собирает готовое сообщение и открывает этот чат —
   поэтому сервер не нужен. Обязательно замените на свой ник. */
const CONTACT_TELEGRAM = 'https://t.me/finlist_offers';

/* cta — текст кнопки на карточке. Разный по категориям: ссылки с одинаковым
   текстом «Перейти» неразличимы в списке ссылок скринридера. */
const CATEGORIES = [
  { id: 'all',    label: 'Все офферы',       cta: 'Оформить' },
  { id: 'loans',  label: 'Займы',            cta: 'Получить деньги' },
  { id: 'debit',  label: 'Дебетовые карты',  cta: 'Оформить карту' },
  { id: 'credit', label: 'Кредитные карты',  cta: 'Оформить карту' }
];

/* Нейтральные факты, верные для всей категории. Перекрываются полем bullets
   у конкретного оффера. Цифр здесь нет намеренно — см. комментарий выше. */
const DEFAULTS = {
  loans: {
    bullets: ['Заявка с телефона', 'Без визита в офис', 'Ставка и ПСК — на сайте кредитора']
  },
  debit: {
    bullets: ['Оформление онлайн', 'Доставка или офис банка', 'Тарифы — на сайте банка']
  },
  credit: {
    bullets: ['Заявка онлайн', 'Решение банка по анкете', 'Ставка и лимит — на сайте банка']
  }
};

const OFFERS = [
  /* ---------------------------- ЗАЙМЫ / МФО ---------------------------- */
  { cat: 'loans', partner: 'Займер',         title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/15?erid=2W5zFHwA2h6' },
  { cat: 'loans', partner: 'MoneyMan',       title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/101/1?erid=2W5zFGacKGm' },
  { cat: 'loans', partner: 'А-Деньги',       title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/qfpshi6yiciu/a0tatlvfxe3/?partner=256384&erid=2SDnjdgCCpg&platform_id=41393' },
  { cat: 'loans', partner: 'Max.Credit',     title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/21yd3v7kmakrn/3djmgjlb309em/?partner=256384&erid=2SDnje5MAdY&platform_id=41393' },
  { cat: 'loans', partner: 'Умные Наличные', title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/cw7ayux4qnjd/58scaykftfru/?partner=256384&erid=2SDnjePDR6f&platform_id=41393' },
  { cat: 'loans', partner: 'Свои Люди',      title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/3pr00khamfq6b/s2wumkrxjey2/?partner=256384&erid=2SDnjcGctGr&platform_id=41393' },
  { cat: 'loans', partner: 'Joy Money',      title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/3jmoqsu44hfmh/guucy3iihi7o/?partner=256384&erid=Kra241DJN&platform_id=41393' },
  { cat: 'loans', partner: 'Миг.Кредит',     title: 'Займ на карту',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1990&erid=2SDnjdHgEMQ' },
  { cat: 'loans', partner: 'PLATIZA',        title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/ru08lmgk5z23/18h07ppgfph5r/?partner=256384&erid=2SDnjcoLtcz&platform_id=41393' },
  { cat: 'loans', partner: 'Вэббанкир',      title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/77?erid=LjN8JwPDS' },
  { cat: 'loans', partner: 'Деньги Сразу',   title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/11?erid=2W5zFJg738c' },
  { cat: 'loans', partner: 'Деньги на дом',  title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/2ainv19neaafo/b3bhb8kl1ocw/?partner=256384&erid=2SDnjdr8aMy&platform_id=41393' },
  { cat: 'loans', partner: 'Рокетмэн',       title: 'Займ на карту',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1843&erid=2SDnjdobmrK' },
  { cat: 'loans', partner: 'Быстроденьги',   title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/613?erid=LjN8JtHPe' },
  { cat: 'loans', partner: 'СМС Финанс',     title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/428?erid=LjN8KLXEs' },
  { cat: 'loans', partner: 'Срочно Деньги',  title: 'Займ на карту',
    url: 'https://t.fincpanetwork.ru/click/14745/38?erid=LjN8Kaxif' },
  { cat: 'loans', partner: 'Турбозайм',      title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/3id6cucfpph05/sexwzl0brtic/?partner=256384&erid=2SDnjdBm4Gu&platform_id=41393' },
  { cat: 'loans', partner: 'OneClickMoney',  title: 'Займ на карту',
    url: 'https://u-cpa.ru/offer/rs/2slk99btrrpda/fd9flid0508a/?partner=256384&erid=2SDnjeyTk2N&platform_id=41393' },

  /* -------------------------- ДЕБЕТОВЫЕ КАРТЫ -------------------------- */
  { cat: 'debit', partner: 'OZON Банк',  title: 'OZON Карта',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=2622&erid=2SDnjcSQqFP' },
  { cat: 'debit', partner: 'ВТБ',        title: 'Дебетовая карта МИР',
    url: 'https://u-cpa.ru/offer/rs/2kktqbn0vhg02/38ynycdkfpvoc/?partner=256384&erid=Kra23hiMc&platform_id=41393' },
  { cat: 'debit', partner: 'ВТБ',        title: 'Карта для иностранных граждан',
    url: 'https://u-cpa.ru/offer/rs/2ptuwh58ust4u/2yev3gdpoihyd/?partner=256384&erid=2SDnjcXM48e&platform_id=41393' },
  { cat: 'debit', partner: 'ОТП Банк',   title: 'ОТП Карта',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1114&erid=2SDnjeiRuUn' },
  { cat: 'debit', partner: 'УБРиР',      title: 'Карта «Моя Жизнь»',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=2298&erid=2SDnjdsbvtS' },
  { cat: 'debit', partner: 'Фора-Банк',  title: 'Карта «Всё включено»',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1182&erid=2SDnjeLQiFt' },

  /* -------------------------- КРЕДИТНЫЕ КАРТЫ -------------------------- */
  /* У Альфа-Банка и Т-Банка в ссылке нет erid — это прямые реферальные
     ссылки. Пока токена нет, маркировка на карточке не печатается. */
  { cat: 'credit', partner: 'Альфа-Банк', title: 'Кредитная карта',
    url: 'https://alfa.me/pGwohX' },
  { cat: 'credit', partner: 'Т-Банк',     title: 'Кредитная карта',
    url: 'https://tbank.ru/baf/27WuLyVOx5O' },
  { cat: 'credit', partner: 'ВТБ',        title: 'Кредитная карта',
    url: 'https://u-cpa.ru/offer/rs/2y3t5vlo0y7ze/3n91cojklf9oe/?partner=256384&erid=2SDnjeyZW6n&platform_id=41393' },
  { cat: 'credit', partner: 'Зенит Банк', title: 'Кредитная карта',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1468&erid=2SDnjdGKRVJ' },
  { cat: 'credit', partner: 'АК Барс Банк', title: 'Карта «115 дней без %»',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1592&erid=2SDnjbrXxdX' },
  { cat: 'credit', partner: 'Кредит Европа Банк', title: 'Карта URBAN CARD',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=1489&erid=2SDnjdLFXE2' },
  { cat: 'credit', partner: 'ОТП Банк',   title: 'Карта «120 дней без %»',
    url: 'https://trk.ppdu.ru/click?uid=345484&oid=2066&erid=2SDnjee1d3Q' }
];

/* Офферы без ссылок — на странице не показываются, чтобы не было кнопок
   в никуда. Появится ссылка — перенесите строку в OFFERS выше. */
const PENDING = [
  { cat: 'loans',  partner: 'Lime',        title: 'Займ на карту' },
  { cat: 'loans',  partner: 'До Зарплаты', title: 'Займ на карту' },
  { cat: 'loans',  partner: 'Zaymigo',     title: 'Займ на карту' },
  { cat: 'debit',  partner: 'Т-Банк',      title: 'Карта Black' },
  { cat: 'debit',  partner: 'Т-Банк',      title: 'Карта для нерезидентов' },
  { cat: 'debit',  partner: 'Т-Банк',      title: 'Исламская карта' },
  { cat: 'debit',  partner: 'Т-Мобайл',    title: 'SIM-карта' }
];

/* Цифры в шапке. Считаются от каталога — руками править не нужно.
   label из трёх форм склоняется по числу: 31 оффер, 32 оффера, 35 офферов. */
const STATS = [
  { value: OFFERS.length, suffix: '',
    label: ['оффер в подборке', 'оффера в подборке', 'офферов в подборке'] },
  { value: new Set(OFFERS.map(function (o) { return o.partner; })).size,
    suffix: '',
    label: ['банк и МФО', 'банка и МФО', 'банков и МФО'] },
  { value: 0, suffix: ' ₽', label: 'комиссия для вас' }
];

/* Бегущая строка партнёров — без повторов */
const TICKER = ['Пампаду', 'Юником24'].concat(
  OFFERS.map(function (o) { return o.partner; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; })
);
