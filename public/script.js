const STORAGE_KEY = 'notes';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const LINE_PATTERN = /^(\d{4}-\d{2}-\d{2}):[ \t]?(.*)$/;

const $ = (selector) => document.querySelector(selector);

// Ordem do array = ordem na tela (de cima para baixo).
let notes = [];

/* Utilitários */

function getToday() {
  const date = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function scrollToBottom() {
  window.scrollTo(0, document.documentElement.scrollHeight);
}

/* Armazenamento */

function loadNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (note) =>
          note &&
          DATE_PATTERN.test(note.date) &&
          typeof note.text === 'string' &&
          note.text.trim() !== ''
      )
      .map((note) => ({
        id: typeof note.id === 'string' && note.id ? note.id : newId(),
        date: note.date,
        text: note.text,
      }));
  } catch (error) {
    return [];
  }
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    setStatus('Não foi possível salvar no navegador.');
  }
}

// Ordena por data (crescente). A ordenação é estável: notas do mesmo dia mantêm a ordem.
function sortNotes() {
  notes.sort((a, b) => a.date.localeCompare(b.date));
}

/* Notas na tela */

function createRow(note) {
  const row = $('#note-template').content.firstElementChild.cloneNode(true);
  row.dataset.id = note.id;
  row.querySelector('.date').textContent = note.date;
  const input = row.querySelector('.text');
  input.value = note.text;
  input.setAttribute('aria-label', `Nota de ${note.date}`);
  return row;
}

function rowOf(id) {
  return [...$('#notes').children].find((row) => row.dataset.id === id);
}

function noteOf(row) {
  return notes.find((note) => note.id === row.dataset.id);
}

function render() {
  const list = $('#notes');
  list.textContent = '';
  notes.forEach((note) => list.append(createRow(note)));
  scrollToBottom();
}

function removeNote(id) {
  const index = notes.findIndex((note) => note.id === id);
  if (index === -1) return;
  notes.splice(index, 1);
  const row = rowOf(id);
  if (row) row.remove();
  saveNotes();
}

function startEdit(row, mode = 'editing') {
  const note = noteOf(row);
  if (!note) return;
  const input = row.querySelector('.text');
  row.classList.add(mode);
  input.readOnly = false;
  input.focus();
  input.select();
}

function finishEdit(row) {
  if (!row || (!row.classList.contains('editing') && !row.classList.contains('creating'))) return;
  const note = noteOf(row);
  if (!note) return;
  const input = row.querySelector('.text');
  row.classList.remove('editing', 'creating');
  input.readOnly = true;

  const text = input.value.trim();
  if (text === '') {
    removeNote(note.id);
    return;
  }
  note.text = text;
  input.value = text;
  saveNotes();
}

function addNote() {
  const list = $('#notes');
  const note = { id: newId(), date: getToday(), text: '' };
  notes.push(note);

  const row = createRow(note);
  list.append(row);

  scrollToBottom();
  startEdit(row, 'creating');
}

const SWIPE_DELETE_THRESHOLD = 80;
let swipeState = null;
let suppressNextClick = false;

function resetRowSwipe(row) {
  row.classList.remove('swiping');
  row.style.transform = '';
  row.style.opacity = '';
}

function onNotesPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  if (event.target.closest('.delete')) return;
  const row = event.target.closest('.note');
  if (!row) return;
  if (row.classList.contains('editing') || row.classList.contains('creating')) return;

  swipeState = {
    row,
    startX: event.clientX,
    startY: event.clientY,
    deltaX: 0,
    dragging: false,
    lockedVertical: false,
  };
}

function onNotesPointerMove(event) {
  if (!swipeState) return;
  const dx = event.clientX - swipeState.startX;
  const dy = event.clientY - swipeState.startY;

  if (!swipeState.dragging && !swipeState.lockedVertical) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
      swipeState.lockedVertical = true;
      return;
    }
    if (dx > 8 && dx > Math.abs(dy)) {
      swipeState.dragging = true;
      swipeState.row.classList.add('swiping');
      if (document.activeElement && swipeState.row.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    } else {
      return;
    }
  }

  if (!swipeState.dragging) return;

  const clampedX = Math.max(0, dx);
  swipeState.deltaX = clampedX;
  const progress = Math.min(clampedX / SWIPE_DELETE_THRESHOLD, 1);
  swipeState.row.style.transform = `translateX(${clampedX}px)`;
  swipeState.row.style.opacity = String(1 - progress * 0.45);
}

function finishSwipeGesture() {
  if (!swipeState) return;
  const { row, deltaX, dragging } = swipeState;
  swipeState = null;

  if (!dragging) return;

  suppressNextClick = true;
  setTimeout(() => {
    suppressNextClick = false;
  }, 0);

  if (deltaX >= SWIPE_DELETE_THRESHOLD) {
    row.classList.remove('swiping');
    row.style.transform = 'translateX(100%)';
    row.style.opacity = '0';
    const noteId = row.dataset.id;
    setTimeout(() => {
      removeNote(noteId);
    }, 120);
  } else {
    resetRowSwipe(row);
  }
}

function onNotesClick(event) {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }
  const row = event.target.closest('.note');
  if (!row) return;
  if (event.target.closest('.delete')) {
    removeNote(row.dataset.id);
  } else if (event.target.closest('.body') && !row.classList.contains('editing') && !row.classList.contains('creating')) {
    startEdit(row, 'editing');
  }
}

function onNotesInput(event) {
  if (!event.target.matches('.text')) return;
  const note = noteOf(event.target.closest('.note'));
  if (!note) return;
  note.text = event.target.value;
  saveNotes();
}

function onNotesFocusOut(event) {
  if (event.target.matches('.text')) finishEdit(event.target.closest('.note'));
}

function onNotesKeydown(event) {
  if (event.key === 'Enter' && event.target.matches('.text')) event.target.blur();
}

/* Telas */

function showView(name) {
  const isOptions = name === 'options';
  $('#view-notes').hidden = isOptions;
  $('#view-options').hidden = !isOptions;
  setStatus('');
  if (!isOptions) scrollToBottom();
  else window.scrollTo(0, 0);
}

function setStatus(message) {
  $('#status').textContent = message;
}

/* Importar e exportar (notes.md) */

// No arquivo: da mais recente para a mais antiga; no mesmo dia, a última criada vem primeiro.
// Na tela é o inverso (a nota mais antiga em cima), então basta inverter e ordenar por data.
function formatNotes() {
  return notes
    .filter((note) => note.text.trim() !== '')
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((note) => `${note.date}: ${note.text.trim()}`)
    .join('\n');
}

function parseNotes(content) {
  const parsed = [];
  content.split(/\r?\n/).forEach((line) => {
    const match = line.match(LINE_PATTERN);
    if (match && match[2].trim() !== '') parsed.push({ date: match[1], text: match[2].trim() });
  });
  // Inverte para a ordem da tela (dentro do mesmo dia, a mais antiga primeiro).
  return parsed.reverse();
}

// Adiciona as notas importadas que ainda não existem (mesma data e mesmo texto). Retorna quantas entraram.
function mergeNotes(imported) {
  const existing = new Map();
  notes.forEach((note) => {
    const key = `${note.date}\n${note.text}`;
    existing.set(key, (existing.get(key) || 0) + 1);
  });

  let added = 0;
  imported.forEach((item) => {
    const key = `${item.date}\n${item.text}`;
    const count = existing.get(key) || 0;
    if (count > 0) {
      existing.set(key, count - 1);
      return;
    }
    notes.push({ id: newId(), date: item.date, text: item.text });
    added += 1;
  });

  sortNotes();
  return added;
}

function exportNotes() {
  const content = formatNotes();
  if (content === '') {
    setStatus('Não há notas para exportar.');
    return;
  }

  const blob = new Blob([`${content}\n`], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'notes.md';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setStatus(`${content.split('\n').length} nota(s) exportada(s).`);
}

async function importNotes(file) {
  const imported = parseNotes(await file.text());

  if (imported.length === 0) {
    setStatus('Nenhuma nota válida encontrada. Use o formato AAAA-MM-DD: texto.');
    return;
  }

  mergeNotes(imported);
  saveNotes();
  render();
  showView('notes');
}

/* Início */

function init() {
  notes = loadNotes();
  sortNotes();
  render();

  $('#add').addEventListener('click', addNote);

  const list = $('#notes');
  list.addEventListener('pointerdown', onNotesPointerDown);
  window.addEventListener('pointermove', onNotesPointerMove);
  window.addEventListener('pointerup', finishSwipeGesture);
  window.addEventListener('pointercancel', finishSwipeGesture);
  list.addEventListener('click', onNotesClick);
  list.addEventListener('input', onNotesInput);
  list.addEventListener('focusout', onNotesFocusOut);
  list.addEventListener('keydown', onNotesKeydown);

  $('#options').addEventListener('click', () => showView('options'));
  $('#back').addEventListener('click', () => showView('notes'));

  $('#export').addEventListener('click', exportNotes);
  $('#import').addEventListener('click', () => $('#file').click());
  $('#file').addEventListener('change', (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (file) importNotes(file);
  });
}

init();
