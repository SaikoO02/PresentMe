import { useEffect, useRef, useState } from 'react';

const catalogKey = 'present-document-list';
const resumeKey = id => 'present-resume-' + id;

export function loadDocuments(defaults) {
  const stored = JSON.parse(localStorage.getItem(catalogKey) || 'null');
  return Array.isArray(stored) ? stored : defaults;
}

function newResume() {
  const profile = JSON.parse(localStorage.getItem('present-profile-values') || '{}');
  return {
    firstName:profile.name || '', lastName:profile.surname || '', role:profile.profession || '',
    city:profile.city || '', phone:profile.phone || '', email:profile.email || '',
    link:profile.links || '', about:profile.about || '',
    projects:[{title:'',points:''}], education:'', educationDetails:'',
    tools:'', ux:'', ui:'', extra:'', languages:'',
  };
}

function DocumentActions({ item, onCancel, onApply }) {
  const dialog = useRef(null);
  const [action, setAction] = useState(item ? 'menu' : 'create');
  const [name, setName] = useState(item?.type || '');
  const [error, setError] = useState('');
  const labels = { create:'Создать резюме', rename:'Переименовать', copy:'Дублировать', delete:'Удалить' };
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  function submit(event) {
    event.preventDefault();
    try {
      onApply(action, name.trim());
    } catch {
      setError('Не удалось сохранить изменения. Проверь доступное место в браузере.');
    }
  }
  return (
    <dialog className="document-actions" ref={dialog} onCancel={onCancel} aria-labelledby="document-action-title">
      <h2 id="document-action-title">{action === 'menu' ? item.type : labels[action]}</h2>
      {action === 'menu' ? <>
        {['rename','copy','delete'].map(key => (
          <button key={key} className={key === 'delete' ? 'danger' : ''} onClick={() => {
            if (key === 'copy') setName(item.type.slice(0, 50) + ' — копия');
            setAction(key);
          }}>{labels[key]}</button>
        ))}
      </> : <form onSubmit={submit}>
        {action === 'delete'
          ? <p>Удалить резюме «{item.type}»? Восстановить его не получится.</p>
          : <label>Название документа
            <input autoFocus required maxLength={60} value={name} placeholder="Например, стажировка в UX/UI"
              onChange={event => setName(event.target.value)}/>
          </label>}
        <button type="submit" className={action === 'delete' ? 'danger' : 'primary'}
          disabled={action !== 'delete' && !name.trim()}>
          {action === 'rename' ? 'Сохранить' : action === 'copy' ? 'Создать копию' : labels[action]}
        </button>
      </form>}
      <button type="button" onClick={onCancel}>Отмена</button>
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}

export default function DocumentLibrary({ defaults, getResume, open }) {
  const [items, setItems] = useState(() => loadDocuments(defaults));
  const [action, setAction] = useState(null);

  function apply(kind, name) {
    const item = action.item;
    const now = Date.now();
    let next;
    let created;
    if (kind === 'delete') {
      next = items.filter(doc => doc.id !== item.id);
    } else if (kind === 'rename') {
      next = items.map(doc => doc.id === item.id ? {...doc, type:name, updatedAt:now} : doc);
    } else {
      const resume = item ? getResume(item) : newResume();
      created = { id:globalThis.crypto?.randomUUID?.() || 'doc-'+now, type:name,
        tone:item?.tone || ['coral','sky','navy'][items.length % 3], updatedAt:now };
      localStorage.setItem(resumeKey(created.id), JSON.stringify({...resume, updatedAt:now}));
      next = [created, ...items];
    }
    try {
      localStorage.setItem(catalogKey, JSON.stringify(next));
    } catch (error) {
      if (created) localStorage.removeItem(resumeKey(created.id));
      throw error;
    }
    if (kind === 'delete') localStorage.removeItem(resumeKey(item.id));
    setItems(next);
    setAction(null);
    if (kind === 'create') open(created, true);
  }

  return (
    <div className="continue-cards">
      {items.map(doc => {
        const resume = getResume(doc);
        const modified = Math.max(doc.updatedAt || 0, resume.updatedAt || 0);
        const date = modified ? 'Обновлено ' + new Date(modified).toLocaleDateString('ru-RU',
          {day:'numeric',month:'long',year:'numeric'}) : doc.updated;
        const summary = resume.updatedAt ? resume.about?.trim() || resume.role || 'Черновик резюме' : doc.text;
        return <article className={'continue-item ' + doc.tone} key={doc.id}>
          <button className="document-open" type="button" aria-label={'Открыть резюме «'+doc.type+'»'} onClick={()=>open(doc)}>
            <b className="continue-label">{doc.type}</b>
            <span className="continue-card">
              <span className="document-summary">{summary}</span>
              <small>{date}</small>
            </span>
          </button>
          <button className="document-more" type="button" onClick={()=>setAction({item:doc})}
            aria-label={'Действия с резюме «'+doc.type+'»'} aria-haspopup="dialog">•••</button>
        </article>;
      })}
      <button type="button" className="document-new" onClick={()=>setAction({})}>
        <span aria-hidden="true">+</span>Создать документ
      </button>
      {action && <DocumentActions item={action.item} onCancel={()=>setAction(null)} onApply={apply}/>}
    </div>
  );
}
