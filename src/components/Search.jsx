import searchIcon from '../../img/search.svg';
import { useEffect, useRef, useState } from 'react';
import { cards } from '../data/cards.mjs';
import Card from './Card';
import Button from './Button';

const filters = [
  ['all', 'Все'],
  ['project', 'Проекты'],
  ['skill', 'Навыки'],
  ['education', 'Образование'],
  ['pinned', 'Закреплённые'],
];

export default function Search() {
  const [filter, setFilter] = useState('all');
  const [text, setText] = useState('');
  const [cardItems, setCardItems] = useState(() => {
    try {
      const stored = localStorage.getItem('present-me-map-cards');
      if (!stored) return cards;
      return JSON.parse(stored).map(card => ({
        ...card,
        category: card.category ?? cards.find(item => item.id === card.id)?.category ?? 'project',
      }));
    } catch {
      return cards;
    }
  });
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ title: '', text: '' });
  const input = useRef(null);
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.success ? 2600 : 6000);
    return () => clearTimeout(timer);
  }, [notice]);
  // Приводим слова к одному виду: маленькие буквы, без лишних пробелов.
  function prepareText(value) {
    return value.toLowerCase().replaceAll('ё', 'е').trim();
  }

  const words = prepareText(text).split(/\s+/);
  const filtered = text.trim() !== '' || filter !== 'all';

  // Проверяем каждое слово в названии и тексте карточки.
  const foundCards = cardItems.filter((card) => {
    if (filter === 'pinned' && !card.pinned) return false;
    if (filter !== 'all' && filter !== 'pinned' && card.category !== filter) return false;
    const cardText = prepareText(card.title + ' ' + card.text);

    for (const word of words) {
      if (!cardText.includes(word)) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  function persistCards(updated, text) {
    setCardItems(updated);
    try {
      localStorage.setItem('present-me-map-cards', JSON.stringify(updated));
      setNotice({ success: true, text });
    } catch {
      setNotice({ success: false, text: 'Не удалось сохранить изменения в браузере. Они видны только до выхода из карты.' });
    }
  }

  function togglePin(card) {
    const updated = cardItems.map(item => item.id === card.id
      ? { ...item, pinned: !item.pinned } : item);
    persistCards(updated, card.pinned ? 'Карточка откреплена' : 'Карточка закреплена');
  }

  function startEditing(card) {
    setEditingId(card.id);
    setDraft({ title: card.title, text: card.text });
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function saveCard(event) {
    event.preventDefault();
    const updated = cardItems.map((card) => card.id === editingId ? { ...card, ...draft } : card);
    persistCards(updated, 'Изменения сохранены');
    setEditingId(null);
  }

  function changeText(event) {
    setText(event.target.value);
  }

  function stopSubmit(event) {
    // Не перезагружаем страницу при нажатии Enter.
    event.preventDefault();
  }

  function clearSearch() {
    setText('');
    input.current.focus();
  }

  return (
    <>
      <h1 className="profile-title map-title"><i>Моя</i> <span>карта</span></h1>
      <p className="intro">Собирай здесь опыт для резюме и портфолио.</p>
      <form className="search" role="search" onSubmit={stopSubmit}>
          <input ref={input} id="search-input" type="search" aria-label="Поиск по карточкам" placeholder="Поиск по карте" value={text}
          onChange={changeText} autoComplete="off" aria-controls="results" />
        {text && <button className="clear-search" type="button" onClick={clearSearch} aria-label="Очистить поиск">×</button>}
        <button className="search-button" type="submit" aria-label="Найти">
          <img src={searchIcon} width="25" height="25" alt="" />
        </button>
      </form>
      <div className="map-filters" role="group" aria-label="Показать карточки">
        {filters.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={filter === key}
            aria-controls="results" onClick={() => setFilter(key)}>
            {label}
          </button>
        ))}
      </div>
      <p className="search-status" role="status" aria-live="polite" aria-atomic="true">
        {filtered ? `Найдено ${foundCards.length} из ${cardItems.length}` : `Всего карточек — ${cardItems.length}`}
      </p>
      <div role="status" className="profile-notice" data-success={notice?.success}>{notice?.text}</div>
      <div id="results" className={filtered ? 'cards filtered' : 'cards'}>
        {foundCards.map((card) => <Card key={card.id} card={card} onPin={togglePin} editing={editingId === card.id} draft={draft} onEdit={startEditing} onDraftChange={updateDraft} onSave={saveCard} onCancel={() => setEditingId(null)} />)}
        {foundCards.length === 0 && (
          <div className="empty-state">
            <h2>Ничего не найдено</h2>
            <p> {filter === 'pinned' && !cardItems.some(card => card.pinned)
              ? 'Нажми на булавку в углу карточки, чтобы закрепить её.'
              : 'Попробуй другое слово или выбери другую группу карточек.'}</p>
            <Button text="Показать всю карту" onClick={() => { setFilter('all'); clearSearch(); }} />
          </div>
        )}
      </div>
    </>
  );
}
