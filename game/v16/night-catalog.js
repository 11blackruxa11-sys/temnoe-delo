import { scripts } from './night-data.js';
import { cases } from './field-cases.js';
const read = (id) => {
  try {
    return JSON.parse(localStorage.getItem('night-v1:' + id));
  } catch {
    return null;
  }
};
function update() {
  const last = read('last');
  const link = document.querySelector('.rd-hero-actions a');
  if (Object.hasOwn(scripts, last)) {
    link.href = 'night.html?city=' + last;
    link.textContent = 'ПРОДОЛЖИТЬ · ' + cases[last].city.toUpperCase();
  }
  for (const card of document.querySelectorAll('#cityCatalogGrid [data-city]')) {
    const id = card.dataset.city,
      state = read(id),
      data = scripts[id];
    card.querySelector('h3').textContent = data.name;
    card.querySelector('h3+p').textContent = data.intro;
    const a = card.querySelector('.city-catalog-action');
    a.textContent = state?.choice != null ? 'Смотреть итог' : state ? 'Продолжить' : 'Начать эпизод';
    a.setAttribute('aria-label', a.textContent + ' · ' + cases[id].city);
    const metrics = card.querySelector('.city-catalog-metrics');
    metrics.innerHTML =
      '<div><small>УЛИКИ</small><strong>' +
      (state?.found?.length || 0) +
      ' / 6</strong></div><div><small>ЛОКАЦИИ</small><strong>3</strong></div><div><small>ПЛЁНКА</small><strong>' +
      (state?.choice != null ? data.letter : '···') +
      '</strong></div>';
  }
}
update();
window.addEventListener('pageshow', update);
