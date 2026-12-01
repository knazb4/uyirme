// Үйірме: кружки и секции
// Новый код урока пишем выше «Запуска»
console.log('script.js подключен');

// ===== Данные: кружки и секции =====
// Позже этот массив тоже придет из файла data.json
const CLUBS = [];
const CATS = {
  sport: 'Спорт',
  music: 'Музыка',
  art: 'Искусство',
  code: 'IT',
};

// ===== Помощник: цена текстом =====
// 0 → 'Бесплатно', 8000 → '8000 ₸ в месяц'
function formatPrice(price) {
  return price === 0 ? 'Бесплатно' : `${price} ₸ в месяц`;
}

const statsEl = document.querySelector('#stats');
const statusEl = document.querySelector('#status');
const retryBtn = document.querySelector('#retry');
const refreshBtn = document.querySelector('#refresh');
const promoEl = document.querySelector('#promo');
const promoText = document.querySelector('#promo-text');
const chips = document.querySelectorAll('.chip');

function renderStats() {
  const free = CLUBS.filter(club => club.price === 0).length;
  statsEl.textContent = `Кружков: ${CLUBS.length} · бесплатных: ${free}`;
}

function renderChipCounts() {
  chips.forEach(chip => {
    const category = chip.dataset.cat;

    const count = category === 'all'
      ? CLUBS.length
      : CLUBS.filter(club => club.category === category).length;

    chip.querySelector('.chip-count').textContent = count;
  });
}

function showPromo(club) {
  promoText.textContent = `${club.title} — ${club.days}, ${club.place}`;
  promoEl.hidden = false;
  console.log('Анонс:', club.title);
}

const clubList = document.querySelector('#clubs');
const clubSelect = document.querySelector('#club-select');

function make(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function createCard(club) {
  const card = make('li', 'card', '');
  card.dataset.id = club.id;
  card.dataset.cat = club.category;

  const tag = make('p', 'card-tag', CATS[club.category]);
  const title = make('h3', 'card-title', club.title);
  const meta = make('p', 'card-meta', `${club.days} · ${club.time} · ${club.place}`);
  const price = make('p', 'card-price', formatPrice(club.price));
  const left = seatsLeft(club);

const seats = make(
  'p',
  'card-seats',
  left === 0 ? 'Мест нет' : `Осталось мест: ${left}`
);

card.classList.toggle('is-full', left === 0);

  const actions = make('div', 'card-actions', '');

  const isFav = state.favs.includes(club.id);

const favBtn = make(
  'button',
  'btn-fav',
  isFav ? '♥ В избранном' : '♡ В избранное'
);

favBtn.classList.toggle('is-fav', isFav);
  favBtn.dataset.action = 'fav';

  const signBtn = make('button', 'btn', 'Записать');
  signBtn.dataset.action = 'sign';
  signBtn.disabled = left === 0;

  actions.append(favBtn, signBtn);
  card.append(tag, title, meta, price, seats, actions);

  return card;
}

function renderEvents() {
  const visible = getVisible();

  clubList.replaceChildren();

  visible.forEach(club => {
    clubList.append(createCard(club));
  });

  foundEl.textContent = `Найдено: ${visible.length}`;
  emptyEl.hidden = visible.length !== 0;
}

function fillSelect() {
  clubSelect.replaceChildren();

  CLUBS.forEach(club => {
    const option = document.createElement('option');
    option.value = club.id;
    option.textContent = `${club.title} · ${club.days}`;
    clubSelect.append(option);
  });

  console.log('Кружков в форме:', CLUBS.length);
}

const searchInput = document.querySelector('#search');
const foundEl = document.querySelector('#found');
const emptyEl = document.querySelector('#empty');

const state = {
  query: '',
  category: 'all',
  favs: [],
  signups: [],
  nextId: 1,
  freeOnly: false,
  sort: 'date',
};

function getVisible() {
  const visible = CLUBS.filter(club =>
    club.title.toLowerCase().includes(state.query.toLowerCase()) &&
    (state.category === 'all' || club.category === state.category) &&
    (!state.freeOnly || club.price === 0)
  );

  if (state.sort === 'cheap') {
    visible.sort((a, b) => a.price - b.price);
  }

  if (state.sort === 'expensive') {
    visible.sort((a, b) => b.price - a.price);
  }

  return visible;
}

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim();
  renderEvents();

  console.log(`Поиск «${state.query}»: ${getVisible().length}`);
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    searchInput.value = '';
    state.query = '';
    renderEvents();

    console.log('Поиск очищен');
  }
});

const chipsEl = document.querySelector('#chips');
const favsEl = document.querySelector('#favs');
const favCount = document.querySelector('#fav-count');
const favsEmpty = document.querySelector('#favs-empty');

function toggleFav(id) {
  const club = CLUBS.find(club => club.id === id);

  if (state.favs.includes(id)) {
    state.favs = state.favs.filter(favId => favId !== id);
    showToast(`«${club.title}» убрано`);
  } else {
    state.favs.push(id);
    showToast(`«${club.title}» в избранном`);
  }
}

function renderFavs() {
  favsEl.replaceChildren();

  state.favs.forEach(id => {
    const club = CLUBS.find(club => club.id === id);

    if (club) {
      favsEl.append(make('li', '', club.title));
    }
  });

  favCount.textContent = state.favs.length;
  favsEmpty.hidden = state.favs.length !== 0;
}

function render() {
  renderEvents();
  renderFavs();
  renderSignups();
  save();
}

chipsEl.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');

  if (!chip) return;

  state.category = chip.dataset.cat;

  chips.forEach(item => {
    item.classList.toggle('is-active', item === chip);
  });

  render();
  console.log('Категория:', state.category);
});

clubList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');

  if (!btn) return;

  const card = btn.closest('.card');
  const id = Number(card.dataset.id);

  if (btn.dataset.action === 'fav') {
    toggleFav(id);
    render();
  }

  if (btn.dataset.action === 'sign') {
    const club = CLUBS.find(club => club.id === id);

    clubSelect.value = id;
    signForm.elements.name.focus();

    console.log('В форме:', club.title);
  }
});

const signForm = document.querySelector('#sign-form');
const submitBtn = signForm.querySelector('button');
const formError = document.querySelector('#form-error');
const signupsEl = document.querySelector('#signups');
const signCount = document.querySelector('#sign-count');
const signupsEmpty = document.querySelector('#signups-empty');

function validate(name, kids, clubId) {
  if (name.length < 2) {
    return 'Имя — минимум 2 буквы';
  }

  if (!Number.isInteger(kids) || kids < 1 || kids > 3) {
    return 'Детей — от 1 до 3';
  }

  const club = CLUBS.find(club => club.id === clubId);
  const left = seatsLeft(club);

  if (kids > left) {
    return `Свободных мест: ${left}`;
  }

  return '';
}

function renderSignups() {
  signupsEl.replaceChildren();

  state.signups.forEach(signup => {
    const club = CLUBS.find(club => club.id === signup.clubId);

    const li = make(
      'li',
      '',
      `${club.title} · ${signup.name} · детей: ${signup.kids}`
    );

    const cancelBtn = make('button', 'btn-link', 'Отменить');
    cancelBtn.dataset.id = signup.id;

    li.append(cancelBtn);
    signupsEl.append(li);
  });

  signCount.textContent = state.signups.length;
  signupsEmpty.hidden = state.signups.length !== 0;
}

signForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const f = signForm.elements;
  const clubId = Number(f.clubId.value);
  const name = f.name.value.trim();
  const kids = Number(f.kids.value);

  const error = validate(name, kids, clubId);
  formError.textContent = error;

  if (error) {
    console.log('Ошибка формы:', error);
    return;
  }

    submitBtn.disabled = true;
  submitBtn.textContent = 'Отправляем...';

  sendSignup(clubId, kids)
    .then(() => {
      state.signups.push({
        id: state.nextId,
        clubId,
        name,
        kids,
      });

      state.nextId += 1;

      signForm.reset();
      signForm.elements.namedItem('name').focus();
      render();

      const club = CLUBS.find((item) => item.id === clubId);
      showToast(`Заявка принята: ${club.title}, детей: ${kids}`);
    })
    .catch((error) => {
      formError.textContent = 'Сервер не ответил. Попробуйте еще раз';
      console.log('Ошибка заявки:', error.message);
    })
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Записать';
    });
});

function seatsLeft(club) {
  let used = 0;

  state.signups.forEach(signup => {
    if (signup.clubId === club.id) {
      used += signup.kids;
    }
  });

  return club.seats - used;
}

signupsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-id]');

  if (!btn) return;

  const id = Number(btn.dataset.id);

  state.signups = state.signups.filter(signup => signup.id !== id);

  render();

  showToast(`Заявка отменена, осталось: ${state.signups.length}`);
});

const resetBtn = document.querySelector('#reset');
const STORAGE_KEY = 'uyirme';

function save() {
  const data = {
    favs: state.favs,
    signups: state.signups,
    nextId: state.nextId,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function load() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    console.log('Сохранений нет');
    return;
  }

  try {
    const data = JSON.parse(saved);

    state.favs = data.favs;
    state.signups = data.signups;
    state.nextId = data.nextId;

    console.log('Загрузили, заявок:', state.signups.length);
  } catch (error) {
    console.log('Ошибка загрузки');
  }
}

resetBtn.addEventListener('click', () => {
  state.favs = [];
  state.signups = [];
  state.nextId = 1;

  render();

  showToast('Избранное и заявки очищены');
});

const toast = document.querySelector('#toast');
const promoBtn = document.querySelector('#promo-toggle');

let toastId = null;
let promoId = null;
let promoIndex = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');

  clearTimeout(toastId);

  toastId = setTimeout(() => {
    toast.classList.remove('is-visible');
    toastId = null;
  }, 3000);

  console.log('Сообщение:', text);
}

function startPromo() {
  if (promoId !== null) return;

  promoId = setInterval(() => {
    promoIndex = (promoIndex + 1) % CLUBS.length;
    showPromo(CLUBS[promoIndex]);
  }, 4000);

  promoBtn.textContent = '⏸ Пауза';
}

function pausePromo() {
  clearInterval(promoId);
  promoId = null;

  promoBtn.textContent = '▶ Продолжить';

  console.log('Анонс на паузе');
}

promoBtn.addEventListener('click', () => {
  if (promoId === null) {
    startPromo();
  } else {
    pausePromo();
  }
});

const freeOnly = document.querySelector('#free-only');
const sortEl = document.querySelector('#sort');
const resetFilters = document.querySelector('#reset-filters');

resetFilters.addEventListener('click', () => {
  state.query = '';
  state.category = 'all';
  state.freeOnly = false;
  state.sort = 'date';

  searchInput.value = '';
  freeOnly.checked = false;
  sortEl.value = 'date';

  chips.forEach(chip => {
    chip.classList.toggle('is-active', chip.dataset.cat === 'all');
  });

  renderEvents();

  console.log('Фильтры сброшены');
});

function start() {
renderStats();
renderChipCounts();
showPromo(CLUBS[0]);
fillSelect();
render();
startPromo();
}

function showStatus(text) {
  statusEl.textContent = text;
  statusEl.hidden = false;
}

async function getJSON(url) {
  const response = await fetch(url);

  console.log(url, response.status, response.ok);

  if (!response.ok) {
    throw new Error(`${url}: ошибка ${response.status}`);
  }

  const data = await response.json();

  return data;
}

async function loadClubs() {
  statusEl.classList.remove('is-error');
  retryBtn.hidden = true;
  showStatus('Загрузка кружков...');

  try {
    const [clubs, seats] = await Promise.all([
  getJSON('data.json'),
  getSeats()
]);

    CLUBS.length = 0;

    clubs.forEach((club) => {
      club.seats = seats[club.id];
      CLUBS.push(club);
    });

    statusEl.hidden = true;
    console.log('Кружки и места пришли:', CLUBS.length);
    start();

  } catch (error) {
    showStatus('Не удалось загрузить кружки');
    statusEl.classList.add('is-error');
    retryBtn.hidden = false;

    console.log('Ошибка:', error.message);
  }
}

retryBtn.addEventListener('click', () => {
  console.log('Повторяем загрузку');
  loadClubs();
});

refreshBtn.addEventListener('click', () => {
  refreshBtn.disabled = true;

  getSeats()
    .then((seats) => {
      CLUBS.forEach((club) => {
        club.seats = seats[club.id];
      });

      renderEvents();
      showToast('Свободные места обновлены');
    })
    .catch((error) => {
      showToast('Не удалось обновить места');
      console.log('Ошибка:', error.message);
    })
    .finally(() => {
      refreshBtn.disabled = false;
    });
});

async function loadData() {
  const response = await fetch('data.json');

  if (!response.ok) {
    throw new Error('Ошибка загрузки файла');
  }

  const data = await response.json();

  console.log('Данные:', data);
}

// ===== Запуск =====
load();
console.log(loadClubs());
loadData();