import { scripts, followup } from './night-data.js';
import { cases } from './field-cases.js';
import { initial, instrument, move, check } from './instruments.js';
const $ = (q) => document.querySelector(q),
  root = $('main'),
  dialog = $('dialog');
const query = new URLSearchParams(location.search).get('city');
const city = Object.hasOwn(scripts, query) ? query : 'novorossiysk',
  story = scripts[city],
  entry = cases[city];
const ids = Object.keys(scripts),
  key = (id) => 'night-v1:' + id;
const fresh = () => ({
  scene: 0,
  found: [],
  pair: [],
  line: -1,
  opened: false,
  solved: false,
  hints: 0,
  errors: 0,
  d: [...initial[city]],
  choice: null,
});
function load(id) {
  try {
    return JSON.parse(localStorage.getItem(key(id)));
  } catch {
    return null;
  }
}
let s = load(city) || fresh(),
  note = '',
  guide = false,
  zoom = false,
  order = [],
  ending = load('final');
let page = s.choice !== null ? 'end' : s.solved ? 'edit' : 'search';
const scenes = story.scenes,
  clues = scenes.flatMap((x) => x.slice(2));
const src = (i) =>
  'assets/' + (city === 'novorossiysk' ? 'novorossiysk-scenes/' : 'city-scenes/') + scenes[i][1] + '.webp';
const done = () => ids.filter((id) => (id === city ? s : load(id))?.choice != null);
const act = (label, a, v = '', on = false, cls = '') =>
  `<button data-a="${a}" data-v="${v}" class="${cls} ${on ? 'on' : ''}" ${on ? 'aria-pressed="true"' : ''}>${label}</button>`;
const cta = (label, a, v) => act(label, a, v, false, 'hot');
const tag = (t) => '<small>' + t + '</small>';
const msg = () => '<p role="status" class="msg">' + note + '</p>';
const sound = (t) => window.CaseAudio?.play(t);
document.title = story.name + ' · ' + entry.city + ' | Тёмное дело';
document.body.dataset.caseAudio = city;
if (city === 'moscow') $('#soundToggle').id = 'soundBtn';
const audio = document.createElement('script');
audio.src = './case-audio.js';
document.body.append(audio);
$('#classic').href = 'field.html?city=' + city + '&classic=1';
function save() {
  try {
    localStorage.setItem(key(city), JSON.stringify(s));
    localStorage.setItem(key('last'), JSON.stringify(city));
    $('#save').textContent = 'Сохранено на этом устройстве';
  } catch {
    $('#save').textContent = 'Сохранение недоступно';
  }
}
function popup(html) {
  $('dialog section').innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function fact(i) {
  const [x, y, label, text] = clues[i];
  return `<article>${tag(scenes[Math.floor(i / 2)][0] + '　/　0' + (i + 1))}<b>${label}</b>${text}</article>`;
}
function inspect(i) {
  if (!s.found.includes(i)) {
    s.found.push(i);
    sound('clue');
  } else sound('paper');
  note = '';
  save();
  render();
  const [x, y] = clues[i];
  const ready = s.opened ? s.found.includes(4) && s.found.includes(5) : s.found.length >= 2;
  popup(
    `<div class="detail"><img src="${src(s.scene)}" style="transform-origin:${x}% ${y}%"></div>` +
      fact(i) +
      '<div class="row">' +
      act('К осмотру', 'close') +
      (ready ? cta(s.opened ? 'К прибору' : 'Сверить показания', 'tab', s.opened ? 'lab' : 'talk') : '') +
      '</div>',
  );
}
const ready = () => s.found.includes(4) && s.found.includes(5);
function search() {
  const n = s.scene;
  return `<div class="places">${scenes.map(([name], i) => (i === 2 && !s.opened ? '<span>⊘ Закрыто</span>' : act(name + ' <sup>' + s.found.filter((j) => Math.floor(j / 2) === i).length + '/2</sup>', 'place', i, n === i))).join('')}</div>
 <div class="viewport ${zoom ? 'zoom' : ''}"><div class="photo">
 <img src="${src(n)}" alt="${scenes[n][0]}" draggable="false">
 ${[2 * n, 2 * n + 1].map((i) => `<button class="pin ${s.found.includes(i) ? 'found' : guide ? 'guide' : ''}" data-a="find" data-v="${i}" aria-label="Осмотреть объект ${(i % 2) + 1}" style="left:${clues[i][0]}%;top:${clues[i][1]}%"><span>${s.found.includes(i) ? '✓' : '+'}</span></button>`).join('')}
 </div></div>
 <div class="bar">${act(zoom ? '− Уменьшить' : '＋ Лупа', 'zoom')}${act(guide ? 'Скрыть метки' : 'Показать метки', 'guide', '', guide)}</div>
 <div class="scan" role="status">${
   note ||
   'Ищи предметы на снимке. ' +
     scenes[n]
       .slice(2)
       .map((c, j) => (s.found.includes(2 * n + j) ? '<s>' + c[2] + '</s>' : c[2]))
       .join(' · ')
 }</div>`;
}
function talk() {
  return `<div class="board">${tag(story.who + '　/　стенограмма')}<h2>Где ложь?</h2>Нажми на фразу, чтобы переспросить. Выбери ложное утверждение и две улики против него.
 <div class="stack">${story.lines.map((t, i) => act('0' + (i + 1) + '　' + t, 'line', i, s.line === i)).join('')}</div>
 ${s.line >= 0 ? '<blockquote>' + tag('Уточняю показания　/　' + story.who) + followup[city][s.line] + '</blockquote>' : ''}
 ${tag('Доказательства　' + s.pair.length + ' / 2')}<div class="grid">${s.found.map((i) => act('<b>' + clues[i][2] + '</b>' + clues[i][3], 'pair', i, s.pair.includes(i))).join('') || 'Сначала осмотри места на снимках.'}</div>
 <div class="row">${cta('Предъявить', 'confront')}${act('Намёк', 'hint')}</div>${msg()}</div>`;
}
function lab() {
  return (
    '<div class="board">' +
    tag(scenes[2][0] + '　/　реконструкция') +
    '<h2>' +
    story.task +
    '</h2>' +
    fact(4) +
    fact(5) +
    (city === 'kaliningrad' || city === 'ekaterinburg' || city === 'kazan'
      ? s.found
          .filter((i) => i < 4)
          .map(fact)
          .join('')
      : '') +
    '<div class="instrument">' +
    instrument(city, s.d, act) +
    '</div><div class="row">' +
    cta('Проверить', 'test') +
    act('Сброс', 'reset') +
    act('Намёк', 'hint') +
    '</div>' +
    msg() +
    '</div>'
  );
}
function side() {
  const n = s.scene;
  const next = s.opened
    ? ready()
      ? cta('Начать реконструкцию', 'tab', 'lab')
      : act('Перейти · ' + scenes[2][0], 'place', 2)
    : s.found.filter((i) => Math.floor(i / 2) === n).length === 2 && s.found.length === 2
      ? cta('Дальше · ' + scenes[1 - n][0], 'place', 1 - n)
      : cta('Проверить показания', 'tab', 'talk');
  return `<aside>${tag(s.opened ? 'Показания изменены' : 'Ночная смена　/　входящее')}<p>${s.opened ? story.reply : story.intro}</p>
 ${!s.opened ? '<blockquote>' + tag(story.who) + story.lines.map((t) => '<div>' + t + '</div>').join('') + '</blockquote>' : ''}
 ${page === 'search' ? next : act('← К осмотру', 'tab', 'search')}
 ${act('Блокнот　' + s.found.length + ' / 6', 'book')}
 </aside>`;
}
function edit() {
  return `<section class="ending">${tag('Перед эфиром　/　решение редактора')}<h2>Что ставим в выпуск?</h2><p>${story.reveal}</p><p>Твой выбор изменит судьбу участников и финал сезона.</p><div class="stack">${story.choice.map((x, i) => act(x + '　↗', 'publish', i)).join('')}</div></section>`;
}
function finish() {
  const list = done(),
    next = ids.find((id) => !list.includes(id));
  return `<section class="ending">${tag('Эфир завершён　/　' + entry.city)}<h2>${s.choice === story.safe ? 'Источник на связи' : 'Источник потерян'}</h2><p>${story.reveal}</p><blockquote>${s.choice === story.safe ? story.good : story.cost}</blockquote>
 <div class="strip">Фрагмент ${list.length}/7　•　${story.cut}　[ ${story.letter} ]</div>
 <p>На всех записях один голос за кадром. Собери семь фрагментов, чтобы открыть исходную запись.</p>
 <div class="row">${next ? '<a class="hot" href="night.html?city=' + next + '">Дальше · ' + cases[next].city + ' →</a>' : cta('Финал сезона', 'final')}${act('Фрагменты', 'reels')}${act('Переиграть', 'again')}</div>
 ${tag('Найдено ' + s.found.length + ' из 6　/　подсказок ' + s.hints + '　/　ошибок ' + s.errors)}</section>`;
}
function final() {
  const allies = ids.filter((id) => (id === city ? s : load(id)).choice === scripts[id].safe).length;
  const outcome =
    allies >= 4
      ? 'Свидетели подтвердили голос главного редактора. Выпуск снят с повтора. Утром тебе отдают ключи от студии.'
      : 'Для независимой проверки нужно четыре голоса. Остальных ты потерял в эфире. Редактор объявил запись очередной инсценировкой.';
  return (
    '<section class="ending">' +
    tag('Исходная плёнка　/　на связи ' + allies + ' из 7') +
    (ending
      ? '<h2>После полуночи</h2><blockquote>' +
        tag('23:47　/　расшифровка исходника') +
        '«Семь городов к полуночи. Снимите хлопушку с кадра. Со схемы срежьте подпись. И уберите мой голос в начале каждого дубля. В эфир это пойдёт как семь независимых расследований».</blockquote><p>' +
        outcome +
        '</p><p>Переиграй отдельные города, чтобы изменить исход.</p><a class="hot" href="index.html#cities">В архив</a>'
      : '<h2>Склей исходник</h2><p>Собери слово по времени записи, от ранней к поздней. Повторное нажатие снимает фрагмент.</p><div class="strip">' +
        (order.map((id) => scripts[id].letter).join(' ') || '· · · · · · ·') +
        '</div><div class="row">' +
        ids
          .map((id) => act(scripts[id].cut + '　' + scripts[id].letter, 'reel', id, order.includes(id)))
          .join('') +
        '</div>' +
        cta('Открыть запись', 'decode') +
        msg()) +
    '</section>'
  );
}
function render() {
  const field = page === 'search' || page === 'talk' || page === 'lab';
  root.innerHTML =
    `<div class="title"><div>${tag('№ ' + entry.number + '　/　' + entry.city)}<h1>${story.name}</h1></div>${act('Плёнка　' + done().length + ' / 7', 'reels')}</div>` +
    (field
      ? `<nav>${act('01　Поиск', 'tab', 'search', page === 'search')}${s.opened ? act('✓ Допрос', 'statement') : act('02　Допрос', 'tab', 'talk', page === 'talk')}${ready() ? act('03　Сверка', 'tab', 'lab', page === 'lab') : '<span>03　Сверка</span>'}</nav><div class="layout"><div>${page === 'search' ? search() : page === 'talk' ? talk() : lab()}</div>${side()}</div>`
      : '<div class="wrap"><img src="' +
        src(2) +
        '" alt="">' +
        (page === 'edit' ? edit() : page === 'end' ? finish() : final()) +
        '</div>');
}
function reels() {
  const list = done();
  popup(
    tag('Ночная смена　/　фрагменты') +
      '<h2>Одна запись на семь городов</h2>' +
      ids
        .map(
          (id) =>
            '<a class="film" href="night.html?city=' +
            id +
            '">' +
            cases[id].city +
            '<b>' +
            (list.includes(id) ? scripts[id].cut + '　' + scripts[id].letter : '···') +
            '</b></a>',
        )
        .join('') +
      (list.length === 7 ? cta('К финалу', 'final') : ''),
  );
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-a]');
  if (!button) {
    const photo = e.target.closest('.photo');
    if (photo) {
      const b = photo.getBoundingClientRect();
      const dist = [...photo.querySelectorAll('.pin:not(.found)')].map((p) => {
        const r = p.getBoundingClientRect();
        return Math.hypot(
          (r.x + r.width / 2 - e.clientX) / b.width,
          (r.y + r.height / 2 - e.clientY) / b.height,
        );
      });
      $('.scan').textContent = !dist.length
        ? 'Здесь всё осмотрено.'
        : Math.min(...dist) < 0.18
          ? 'Совсем рядом. Проверь детали вокруг.'
          : 'Здесь следов нет. Попробуй другую часть снимка.';
    }
    return;
  }
  const a = button.dataset.a,
    v = button.dataset.v,
    i = Number(v),
    prev = page;
  if (dialog.open) dialog.close();
  sound(a === 'place' ? 'travel' : 'paper');
  note = '';
  switch (a) {
    case 'close':
      return;
    case 'find':
      return inspect(i);
    case 'reels':
      return reels();
    case 'book':
      return popup(
        tag('Блокнот　/　' + entry.city) +
          '<h2>Находки</h2>' +
          (s.found.map(fact).join('') || 'Нажимай на предметы на снимке. Если застрял, включи метки.'),
      );
    case 'statement':
      return popup(
        tag(story.who) +
          '<blockquote>' +
          story.lines[story.lie] +
          '</blockquote>' +
          s.pair.map(fact).join('') +
          '<p>' +
          story.reply +
          '</p>',
      );
    case 'tab':
      page = v;
      break;
    case 'place':
      page = 'search';
      s.scene = i;
      zoom = guide = false;
      break;
    case 'guide':
      guide = !guide;
      if (guide) s.hints++;
      break;
    case 'zoom':
      zoom = !zoom;
      break;
    case 'line':
      s.line = i;
      sound('dialogue');
      break;
    case 'pair':
      if (s.pair.includes(i)) s.pair.splice(s.pair.indexOf(i), 1);
      else if (s.pair.length < 2) s.pair.push(i);
      else note = 'Сними одно из двух доказательств, чтобы заменить его.';
      break;
    case 'hint':
      s.hints++;
      note = page === 'lab' ? story.hint : story.why;
      break;
    case 'confront':
      if (s.line < 0 || s.pair.length !== 2)
        note = 'Нужны фраза и две улики. Вернись к поиску, если чего-то не хватает.';
      else if (s.line !== story.lie || !story.pair.every((j) => s.pair.includes(j))) {
        s.errors++;
        note =
          s.line !== story.lie
            ? 'Свидетель не отступает. Эти находки не опровергают выбранную фразу. Проверь другую фразу.'
            : story.why;
      } else {
        s.opened = true;
        s.scene = 2;
        page = 'search';
        zoom = guide = false;
        sound('dialogue');
        popup(
          tag(story.who) +
            '<h2>Пауза в записи</h2><blockquote>' +
            story.reply +
            '</blockquote>' +
            cta('Открыть · ' + scenes[2][0], 'close'),
        );
      }
      break;
    case 'key':
      note = move(city, s.d, v) || '';
      break;
    case 'reset':
      s.d = [...initial[city]];
      break;
    case 'test':
      note = check(city, s.d);
      if (note) s.errors++;
      else {
        s.solved = true;
        page = 'edit';
        sound('success');
      }
      break;
    case 'publish':
      s.choice = i;
      page = 'end';
      sound('success');
      break;
    case 'again':
      return popup(
        '<h2>Начать заново?</h2><p>Сбросится только этот эпизод и общий финал. Остальные города сохранятся.</p>' +
          cta('Начать заново', 'restart'),
      );
    case 'restart':
      s = fresh();
      ending = null;
      order = [];
      guide = zoom = false;
      page = 'search';
      try {
        localStorage.removeItem(key('final'));
      } catch {}
      break;
    case 'final':
      if (done().length === 7) page = 'final';
      break;
    case 'reel':
      order = order.includes(v) ? order.filter((x) => x !== v) : [...order, v];
      break;
    case 'decode':
      if (order.map((x) => scripts[x].letter).join('') !== 'ПОДМЕНА')
        note = 'Временная дорожка прерывается. Проверь порядок всех семи записей.';
      else {
        ending = true;
        try {
          localStorage.setItem(key('final'), 'true');
        } catch {}
        sound('success');
      }
      break;
  }
  save();
  render();
  if (prev !== page || a === 'place' || a === 'publish' || (a === 'decode' && ending)) window.scrollTo(0, 0);
  else if (!dialog.open)
    root.querySelector('[data-a="' + a + '"][data-v="' + v + '"]')?.focus({ preventScroll: true });
  if (note && $('.msg')) $('.msg').scrollIntoView({ block: 'nearest' });
});
render();
window.addEventListener('pageshow', (event) => {
  if (event.persisted && JSON.stringify(load(city) || fresh()) !== JSON.stringify(s)) location.reload();
});
