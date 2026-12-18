const strips = ['△  СЪЁМ  ◇', '■  МАКЕТ  ●', '◇  КИ  ▌', '●  ДЛЯ  △'];
const cards = ['А · автор, 1918', 'Б · принят в 1976', 'В · автор, 1965', 'Г · серия 2003'];
const edges = {
  Вход: { Шлюз: 1, Лестница: 2, Кладовая: 4 },
  Кладовая: { Манометр: 2 },
  Лестница: { Пост: 3, Манометр: 2 },
  Манометр: { Пост: 3 },
  Пост: {},
};
const crates = ['17 ◠  104 кг', '18 ◠  110 кг', '19 □  104 кг'];
const glass = ['∩', '≈', '○', '•'];
export const initial = {
  novorossiysk: [2, 1, 0, 0],
  moscow: [],
  spb: [3, 2, 1, 0],
  ekaterinburg: [],
  kazan: [1, 1, 1],
  samara: ['Вход'],
  kaliningrad: [0, 0],
};
const elapsed = (d) => d.slice(1).reduce((n, x, i) => n + edges[d[i]][x], 0);
export function instrument(city, d, btn) {
  const key = (label, id, on = false) => btn(label, 'key', id, on);
  const options = (arr, selected) => arr.map((x, i) => key(x, i, selected.includes(i))).join('');
  switch (city) {
    case 'moscow':
      return (
        '<div class="strip">' +
        (d.map((i) => strips[i]).join(' / ') || '··· / ··· / ··· / ···') +
        '</div><div class="grid">' +
        options(strips, d) +
        '</div>Нажми ещё раз, чтобы снять полосу.'
      );
    case 'spb':
      return (
        '<div class="glass">' +
        d.map((v) => '<span>' + glass[v] + '</span>').join('') +
        '</div><div class="row">' +
        key('↻ Повернуть', 0) +
        key('⇆ Отразить', 1) +
        '</div>∩ Арка　≈ Волна　○ Круг　• Точка'
      );
    case 'ekaterinburg':
      return '<div class="grid">' + options(cards, d) + '</div>';
    case 'samara':
      return (
        '<div class="strip">' +
        d.join(' → ') +
        '　' +
        elapsed(d) +
        ' / 7 мин</div><div class="row">' +
        Object.entries(edges[d.at(-1)])
          .map(([v, n]) => key(v + ' +' + n, v))
          .join('') +
        key('↶ Назад', 'back') +
        '</div>'
      );
    case 'kaliningrad':
      return (
        '<div class="row">' +
        options(crates, [d[0]]) +
        '</div><div class="strip">На весах　' +
        ([104, 110, 104][d[0]] - d[1]) +
        ' кг</div><div class="row">' +
        [18, 20, 26].map((n) => key('− ' + n + ' кг', n, d[1] === n)).join('') +
        '</div>'
      );
    default:
      return (
        '<div class="dial">' +
        d
          .map(
            (n, i) =>
              (i === 2 && d.length === 4 ? ':' : '') +
              '<div>' +
              key('＋', i + 1) +
              '<strong>' +
              n +
              '</strong>' +
              key('−', -i - 1) +
              '</div>',
          )
          .join('') +
        '</div>'
      );
  }
}
export function move(city, d, id) {
  const n = Number(id);
  switch (city) {
    case 'samara':
      if (id === 'Шлюз') return 'Дверь опломбирована. Вернись к схеме.';
      if (id === 'back') {
        if (d.length > 1) d.pop();
      } else if (Object.hasOwn(edges[d.at(-1)], id)) d.push(id);
      break;
    case 'spb':
      d.splice(0, 4, ...(n ? [1, 0, 3, 2] : [2, 0, 3, 1]).map((i) => d[i]));
      break;
    case 'moscow':
    case 'ekaterinburg':
      if (d.includes(n)) d.splice(d.indexOf(n), 1);
      else d.push(n);
      break;
    case 'kaliningrad':
      if (n < 3) {
        d[0] = n;
        d[1] = 0;
      } else d[1] = n;
      break;
    default: {
      const i = Math.abs(n) - 1;
      d[i] = city === 'kazan' ? 1 + ((d[i] + Math.sign(n) + 6) % 7) : (d[i] + Math.sign(n) + 10) % 10;
    }
  }
}
export function check(city, d) {
  const v = d.join('');
  switch (city) {
    case 'novorossiysk':
      return v === '2113'
        ? ''
        : v === '2109'
          ? 'Это время порта. У камеры свои часы.'
          : 'Проверь, от какого импульса идёт отсчёт и куда сдвинуты часы.';
    case 'moscow':
      return v === '1302'
        ? ''
        : d.length < 4
          ? 'В строке четыре части.'
          : 'Рисунок кромок разрывается. Проверь первый знак и каждый стык.';
    case 'spb':
      return v === '1032'
        ? ''
        : d[0] === 1
          ? 'Волна на месте. Проверь знак под ней.'
          : 'Найди верхний левый угол контрольной копии.';
    case 'ekaterinburg':
      return [...d].sort().join('') === '02'
        ? ''
        : d.includes(1)
          ? 'Поступление в фонд не датирует сам обмер.'
          : 'Сверь даты на оригиналах с годом сноса. Нужны оба свидетельства.';
    case 'kazan':
      return v === '436'
        ? ''
        : [...d].sort().join('') === '346'
          ? 'Уровни верны. Проверь порядок по ширине следа.'
          : 'Проверь, каким номером обозначены ворота у каждой бригады.';
    case 'samara':
      return d.at(-1) !== 'Пост'
        ? 'Маршрут должен закончиться на посту.'
        : !d.includes('Манометр')
          ? 'Без показания давления маршрут не засчитывается.'
          : elapsed(d) > 7
            ? 'Ты опоздал. Найди более короткий путь к прибору.'
            : '';
    case 'kaliningrad':
      return d[0] === 2
        ? 'Форма оттиска не совпадает.'
        : d[1] !== [18, 26][d[0]]
          ? 'У каждого ящика своя тара. Проверь таблицу.'
          : d[0] === 0
            ? 'Чистый вес больше указанного в карточке.'
            : '';
  }
}
