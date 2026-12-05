import { cases, coverPath, licenseLink, photoCredit, photoPath, progressKey } from './field-cases.js?v=2';

const root = document.querySelector('#case');
const dialog = document.querySelector('#record');
const slug = new URLSearchParams(location.search).get('city') || 'novorossiysk';
const entry = Object.hasOwn(cases, slug) ? cases[slug] : null;
const steps = ['Осмотр', 'Сверка', 'Версия'];

function loadProgress() {
  const clean = { anchor: false, read: [], solved: false, done: false, draft: null, claim: null, proofs: [], hints: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey(slug)));
    return saved ? { ...clean, ...saved } : clean;
  } catch {
    return clean;
  }
}
const state = loadProgress();
let step = state.done ? 2 : state.solved ? 2 : state.anchor ? 1 : 0;
let marker = '';
const feedback = { text: '' };
let recordOpener;
let savedLocally = true;
const puzzle = entry?.puzzle;

function save() {
  try {
    localStorage.setItem(progressKey(slug), JSON.stringify(state));
  } catch {
    savedLocally = false;
  }
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function flag(value) {
  return 'aria-pressed="' + Boolean(value) + '"';
}

function reached(index) {
  return index === 0 || (index === 1 && state.anchor) || (index === 2 && state.solved);
}

function caseImage(alt = '', options = '') {
  return '<img src="' + photoPath(slug) + '" alt="' + escape(alt) + '" ' + options + '>';
}

function header() {
  const doneCount = Number(state.anchor) + Number(state.solved) + Number(state.done);
  return `<section class="case-intro">
    <div class="cover-photo" aria-hidden="true"><img src="${coverPath(slug)}" alt="" fetchpriority="high"></div>
    <div class="frame intro-content">
      <p class="eyebrow"><span>ДЕЛО №${entry.number}</span> <span>${entry.city}</span></p>
      <h1>${entry.title}</h1>
      <p class="hook">${entry.hook}</p>
      <div class="intro-footer"><a href="#stage" data-resume>${state.done ? 'Открыть протокол' : state.anchor ? 'Продолжить расследование' : 'К осмотру'}</a><a href="${entry.chapter}">Основные главы дела</a>
        <span id="save-status">${state.done ? 'Протокол составлен' : savedLocally ? 'Прогресс сохраняется в браузере' : 'Сохранение в этом браузере недоступно'}</span>
      </div>
    </div>
  </section>
  <div class="notebook-nav">
    <nav class="frame case-steps" aria-label="Этапы расследования">
      ${steps.map((label, index) => `<button type="button" class="step" data-step="${index}" ${index === step ? 'aria-current="step"' : ''} ${reached(index) ? '' : 'disabled'}>
        <span class="step-number" aria-hidden="true">${index < doneCount ? '✓' : index + 1}</span> <span>${label}</span>
      </button>`).join('')}
    </nav>
  </div>`;
}

function scene() {
  const selected = marker ? entry.points[marker] : null;
  const found = state.anchor && !selected;
  const description = selected ? selected.note : found ? entry.points[entry.anchor].note : 'Выбери метку на фотографии и сверь её с описанием.';
  return `<div class="scene-layout">
    <div class="scene-instruction">
      <h2 tabindex="-1" id="step-title">Осмотри фотографию</h2>
      <p>${entry.photoTask}</p>
    </div>
    <figure class="scene">${caseImage(entry.place)}
      <div class="photo-points">
      ${Object.entries(entry.points).map(([id, point], i) => `<button class="photo-pin ${state.anchor && id === entry.anchor ? 'confirmed' : ''}" type="button" style="--x:${point.x}%;--y:${point.y}%" data-marker="${id}" ${flag(marker === id)} aria-label="Метка ${i + 1}, ${point.label}">${i + 1}</button>`).join('')}
      </div>
      <figcaption>${entry.place}</figcaption>
    </figure>
    <div class="scene-action">
      <div class="observation" aria-live="polite">
        <h3>${selected?.label || (found ? 'Ориентир подтверждён' : 'Запись осмотра')}</h3>
        <p>${description}</p>
      </div>
      <button class="primary" data-step="1" type="button" ${state.anchor ? '' : 'disabled'}>Перейти к сверке</button>
    </div>
  </div>`;
}

function renderRecords() {
  return `<aside class="records" aria-labelledby="records-title">
    <h3 id="records-title">Материалы дела</h3>
    <div class="record-list">${entry.docs.map((item, index) => {
      const read = state.read.includes(index);
      return `<button type="button" class="record-card" data-doc="${index}">
        <span class="record-type">${item.type}</span>
        <strong>${item.title}</strong>
        <span class="read-state">${read ? 'Изучено' : 'Открыть'}</span>
      </button>`;
    }).join('')}</div>
  </aside>`;
}

function optionButtons(group, options, selected) {
  return options.map(option => `<button type="button" class="option" data-group="${group}" data-option="${option.id}" ${flag(selected.includes(option.id))}>${option.label}</button>`).join('');
}

function sequenceEditor() {
  const selected = state.draft || [];
  const labels = new Map(puzzle.options.map(option => [option.id, option.label]));
  return `<ol class="sequence" aria-label="Выбранный порядок">
    ${puzzle.options.map((_, index) => {
      const item = selected[index];
      return `<li><span class="slot-number">${index + 1}</span>${item ? `<button class="option" data-remove="${item}" type="button" aria-label="Убрать: ${labels.get(item)}">${labels.get(item)}</button>` : '<span>Выбери событие</span>'}</li>`;
    }).join('')}
  </ol><div class="options">${optionButtons('sequence', puzzle.options, selected)}</div>`;
}

function mirrorEditor() {
  const { rotation = 0, flipped = false } = state.draft || {};
  let cells = puzzle.symbols;
  if (flipped) cells = [cells[1], cells[0], cells[3], cells[2]];
  for (let turn = 0; turn < rotation; turn++) cells = [cells[2], cells[0], cells[3], cells[1]];
  return `<div class="light-table" role="group" aria-label="Оттиск, два ряда сверху вниз">
    ${cells.map(({ label }) => `<div class="film-cell">${label}</div>`).join('')}
  </div><div class="options">
    <button class="option" type="button" data-film="flip" ${flag(flipped)}>Перевернуть плёнку</button>
    <button class="option" type="button" data-film="rotate">Повернуть на 90°</button>
  </div>`;
}

function fieldsEditor() {
  return puzzle.fields.map((item, index) => `<fieldset class="choice-set"><legend>${item.label}</legend>
    <div class="options">${optionButtons(index, item.options, [state.draft?.[index]])}</div>
  </fieldset>`).join('');
}

function tiersEditor() {
  return `<div class="tiers" aria-label="Ярусы башни, сверху вниз">
    ${Array.from({ length: 7 }, (_, index) => 7 - index).map(level => `<div class="tier" style="--tier:${level}">
      <span class="tier-level">${level}</span>
      <div class="options">${puzzle.labels.map((label, index) => `<button type="button" class="option" data-option="${level}" data-group="${index}" ${flag(state.draft?.[index] === String(level))} aria-label="${label}, ярус ${level}">${label}</button>`).join('')}</div>
    </div>`).join('')}
  </div>`;
}

function routeEditor() {
  const nodes = Object.fromEntries(puzzle.nodes.map(node => [node.id, node]));
  const chosen = state.draft || ['start'];
  const last = nodes[chosen.at(-1)];
  const minutes = chosen.slice(1).reduce((sum, id, index) => sum + nodes[chosen[index]].edges[id], 0);
  return `<div class="route-log"><span>Выбранный путь</span><strong>${chosen.map(id => nodes[id].label).join(' → ')}</strong><span>Время: ${minutes} мин</span></div>
    ${Object.keys(last.edges).length ? `<p class="tool-label">Переходы от точки «${last.label}»</p>
    <div class="options">${optionButtons('route', Object.entries(last.edges).map(([id, cost]) => ({ id, label: nodes[id].label + ' · ' + cost + ' мин' })), [])}</div>` : ''}
    <button class="quiet" type="button" data-route-undo ${chosen.length < 2 ? 'disabled' : ''}>Убрать последний переход</button>`;
}

function manifestEditor() {
  return `<table class="manifest">
    <thead><tr>${puzzle.headers.map(label => '<th scope="col">' + label + '</th>').join('')}</tr></thead>
    <tbody>${puzzle.rows.map(item => `<tr><th scope="row"><button type="button" class="option" data-group="row" data-option="${item.id}" ${flag(state.draft?.row === item.id)}>${item.cells[0]}</button></th>
    ${item.cells.slice(1).map(cell => '<td>' + cell + '</td>').join('')}</tr>`).join('')}</tbody>
  </table><fieldset class="choice-set"><legend>Масса содержимого</legend><div class="options">
    ${optionButtons('mass', puzzle.masses.map(id => ({ id, label: id + ' кг' })), [state.draft?.mass])}
  </div></fieldset>`;
}

const editors = {
  sequence: sequenceEditor,
  fields: fieldsEditor,
  mirror: mirrorEditor,
  flags: () => '<div class="options column-options">' + optionButtons('flags', puzzle.options, state.draft || []) + '</div>',
  tiers: tiersEditor,
  route: routeEditor,
  manifest: manifestEditor
};

function notice() {
  return `<p id="feedback" class="feedback" role="status">${feedback.text}</p>`;
}

function comparison() {
  const ready = state.read.length === entry.docs.length;
  return `<div class="work-layout">
    ${renderRecords()}
    <div class="workbench">
      <h2 tabindex="-1" id="step-title">${puzzle.title}</h2>
      <p>${puzzle.prompt}</p>
      <div class="puzzle-controls">${state.solved ? `<div class="finding"><strong>Сверка завершена</strong><p>${puzzle.result}</p></div>` : editors[puzzle.type]()}</div>
      ${state.solved ? '<button class="primary" type="button" data-step="2">Собрать версию</button>' : `
      <div class="action-row"><button class="primary" type="button" data-check="puzzle" ${ready ? '' : 'disabled'}>Проверить вывод</button>
      <button class="quiet" type="button" data-hint ${state.hints >= puzzle.hints.length ? 'disabled' : ''}>Подсказка${state.hints ? ' · ' + state.hints + '/' + puzzle.hints.length : ''}</button></div>
      ${ready ? '' : '<p class="tool-label">Чтобы проверить вывод, открой все материалы дела.</p>'}
      ${state.hints ? '<div class="hint">' + puzzle.hints[state.hints - 1] + '</div>' : ''}
      ${notice()}`}
    </div>
  </div>`;
}

function verdict() {
  if (state.done) return `<div class="closing">
    <p class="eyebrow"><span>ДЕЛО №${entry.number}</span><span>ПРОТОКОЛ СОСТАВЛЕН</span></p>
    <h2 tabindex="-1" id="step-title">Версия подтверждена</h2><p>${entry.ending}</p>
    <div class="action-row"><a class="primary" href="${entry.chapter}">Перейти к основным главам</a><a class="quiet" href="./index.html#cities">Выбрать другой город</a></div>
  </div>`;

  const options = [
    { id: 'scene', label: 'Запись осмотра фотографии' },
    ...entry.docs.map((doc, index) => ({ id: 'doc-' + index, label: doc.title }))
  ];
  return `<div class="work-layout">
    ${renderRecords()}
    <div class="workbench">
      <h2 tabindex="-1" id="step-title">Подпиши протокол</h2>
      <p>Выбери версию и приложи к ней два документа.</p>
      <div class="finding"><strong>Что установила сверка</strong><p>${puzzle.result}</p></div>
      <fieldset class="choice-set"><legend>Версия событий</legend>
        <div class="options column-options">${optionButtons('claim', entry.claims.map((label, index) => ({ id: String(index), label })), [state.claim])}</div>
      </fieldset>
      <fieldset class="choice-set"><legend>Приложения к протоколу</legend>
        <p>${entry.proofPrompt}</p>
        <div class="options">${optionButtons('proof', options, state.proofs)}</div>
      </fieldset>
      <button class="primary" type="button" data-check="verdict">Подписать протокол</button>
      ${notice()}
    </div>
  </div>`;
}

function credits() {
  return `<div class="frame notes">
    <details><summary>Источник фотографии</summary>
      <p><a href="${photoCredit(entry)}">${entry.place}</a> · ${entry.author} · <a href="${licenseLink(entry.license)}">${entry.license}</a>. WebP-версия, цветокоррекция и кадрирование в интерфейсе. Фотография служит ориентиром. Игровые документы и ход расследования вымышлены.</p>
    </details>
  </div>`;
}

function render({ focus = false, restore } = {}) {
  const body = [scene, comparison, verdict][step]();
  root.style.setProperty('--photo-position', entry.position);
  root.innerHTML = header() + `<section class="frame stage" id="stage">${body}</section>` + credits();
  if (focus) {
    document.querySelector('#step-title').focus({ preventScroll: true });
    document.querySelector('#stage').scrollIntoView({ block: 'start' });
  } else if (restore) {
    const match = Array.from(root.querySelectorAll('button')).find(button => Object.entries(restore).every(([key, value]) => button.dataset[key] === value));
    match?.focus({ preventScroll: true });
  }
}

function sameMembers(left, right) {
  return left.length === right.length && right.every(value => left.includes(value));
}

function checkPuzzle() {
  const draft = state.draft;
  if (!draft || state.read.length < entry.docs.length) return 'Сначала сверь материалы и собери ответ.';
  const answer = puzzle.answer;
  if (puzzle.type === 'flags' && draft.length !== puzzle.limit) return 'Отметь ровно два листа.';
  if (puzzle.type === 'sequence' && draft.length !== answer.length) return 'Заполни весь порядок событий.';
  if (puzzle.type === 'route' && draft.at(-1) !== 'post') return 'Доведи маршрут до нижнего поста.';
  const matches = puzzle.type === 'flags' ? sameMembers(draft, answer) :
    Object.entries(answer).every(([key, value]) => draft[key] === value);
  if (!matches) return 'Сверка не сходится. Проверь условия в материалах или возьми подсказку.';
  state.solved = true;
  return '';
}

function checkVerdict() {
  if (state.claim === null || state.proofs.length !== entry.proof.length) return 'Выбери версию и два приложения к протоколу.';
  if (state.claim !== String(entry.claim)) return 'Версия не согласуется с результатом сверки.';
  if (!sameMembers(state.proofs, entry.proof)) return 'Версия сходится. Подбери документы, которые прямо доказывают именно этот вывод.';
  state.done = true;
  return '';
}

function toggleItem(items, value, max = Infinity) {
  if (items.includes(value)) return items.filter(item => item !== value);
  return items.length < max ? [...items, value] : items;
}

function applyChoice(group, value) {
  const draft = state.draft;
  feedback.text = '';
  if (group === 'claim') state.claim = value;
  else if (group === 'proof') {
    const previous = state.proofs;
    state.proofs = toggleItem(previous, value, entry.proof.length);
    if (previous === state.proofs) feedback.text = 'К протоколу прикладываются два источника. Сними одну отметку, чтобы выбрать другой.';
  } else if (group === 'sequence') state.draft = toggleItem(draft || [], value);
  else if (group === 'flags') {
    state.draft = toggleItem(draft || [], value, puzzle.limit);
    if (draft === state.draft) feedback.text = 'Сними одну отметку, чтобы выбрать другой лист.';
  } else if (group === 'route') state.draft = [...(draft || ['start']), value];
  else state.draft = { ...draft, [group]: value };
}

function openRecord(index, from) {
  const doc = entry.docs[index];
  if (!state.read.includes(index)) {
    state.read.push(index);
    root.querySelector(`[data-doc="${index}"] .read-state`).textContent = 'Изучено';
    save();
  }
  recordOpener = from;
  document.querySelector('#record-content').innerHTML = `<p class="paper-type">${doc.type}</p><h2 id="paper-title">${doc.title}</h2>
    <div class="paper-lines">${doc.lines.map(line => '<p>' + line + '</p>').join('')}</div>`;
  dialog.setAttribute('aria-labelledby', 'paper-title');
  dialog.showModal();
}

function onAction(event) {
  if (event.target.closest('[data-resume]')) {
    event.preventDefault();
    document.querySelector('#step-title').focus({ preventScroll: true });
    document.querySelector('#stage').scrollIntoView({ block: 'start' });
    return;
  }
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const data = button.dataset;
  let focus = false;
  if (data.doc !== undefined) {
    openRecord(Number(data.doc), data.doc);
    return;
  }
  if (data.step !== undefined) {
    if (!reached(Number(data.step))) return;
    step = Number(data.step);
    marker = '';
    feedback.text = '';
    focus = true;
  } else if (data.marker) {
    marker = data.marker;
    if (marker === entry.anchor) state.anchor = true;
  } else if (data.option) {
    applyChoice(data.group, data.option);
  } else if (data.film) {
    const { rotation = 0, flipped = false } = state.draft || {};
    state.draft = data.film === 'flip'
      ? { rotation: (4 - rotation) % 4, flipped: !flipped }
      : { rotation: (rotation + 1) % 4, flipped };
    feedback.text = '';
  } else if (data.remove) {
    state.draft = state.draft.filter(id => id !== data.remove);
  } else if ('routeUndo' in data) {
    state.draft = state.draft.slice(0, -1);
  } else if ('hint' in data) {
    state.hints += 1;
  } else if (data.check) {
    feedback.text = data.check === 'puzzle' ? checkPuzzle() : checkVerdict();
    focus = state.done;
  } else {
    return;
  }
  save();
  const question = document.querySelector('#stage');
  const currentY = window.scrollY;
  const stageOffset = question?.getBoundingClientRect().top;
  render({ focus, restore: { ...data } });
  if (!focus && stageOffset !== undefined) {
    const newOffset = document.querySelector('#stage').getBoundingClientRect().top;
    if (Math.abs(newOffset - stageOffset) > 2) window.scrollTo(0, currentY + newOffset - stageOffset);
  }
  if (state.solved && data.check === 'puzzle') {
    root.querySelector('.workbench [data-step="2"]')?.focus({ preventScroll: true });
  }
}

if (entry) {
  document.title = entry.city + ' · ' + entry.title + ' | Тёмное дело';
  root.addEventListener('click', onAction);
  dialog.addEventListener('close', () => render({ restore: { doc: recordOpener } }));
  render();
} else {
  root.innerHTML = '<div class="frame closing"><h1>Дело не найдено</h1><a class="primary" href="./index.html#cities">Вернуться в архив</a></div>';
}
