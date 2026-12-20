const categories = {
  project: { label: 'Проект', path: 'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20' },
  skill: { label: 'Навык', path: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z' },
  education: { label: 'Образование', path: 'M2 9l10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6M22 9v7' },
};

export default function Card({ card, onPin, editing, draft, onEdit, onDraftChange, onSave, onCancel }) {
  const categoryKey = categories[card.category] ? card.category : 'project';
  const category = categories[categoryKey];
  const pinAction = card.pinned ? 'Открепить' : 'Закрепить';
  return (
    <article data-category={categoryKey} className={`card card--${card.size}${editing ? ' is-editing' : ''}`}>
      <div className="card-line">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d={category.path}/></svg>
        {category.label}
        <button className="card-pin" type="button" aria-pressed={!!card.pinned}
          title={pinAction} aria-label={`${pinAction} карточку «${card.title}»`} onClick={() => onPin(card)}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M7 3h10l-2 3v5l4 4v1H5v-1l4-4V6ZM12 16v6"/>
          </svg>
        </button>
      </div>
      {editing ? (
        <form className="card-edit-form" onSubmit={onSave}>
          <label>
            Название
            <input value={draft.title} onChange={(event) => onDraftChange('title', event.target.value)} required />
          </label>
          <label>
            Описание
            <textarea value={draft.text} onChange={(event) => onDraftChange('text', event.target.value)} rows="4" required />
          </label>
          <div className="card-edit-actions">
            <button type="submit">Сохранить</button>
            <button type="button" onClick={onCancel}>Отмена</button>
          </div>
        </form>
      ) : (
        <>
          <h2>{card.title}</h2>
          <p>{card.text}</p>
          {card.comment && <p className="ai-card-comment"><b>Комментарий наставника:</b> {card.comment}</p>}
          <button className="card-edit-button" type="button" onClick={() => onEdit(card)}>Редактировать</button>
        </>
      )}
    </article>
  );
}
