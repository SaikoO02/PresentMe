import { useEffect, useRef, useState } from 'react';

export function HistoryItem({ chat, active, select, rename, remove }) {
  const dialog = useRef(null);
  const [title, setTitle] = useState(chat.title);
  const [confirm, setConfirm] = useState(false);
  function open() {
    setTitle(chat.title);
    setConfirm(false);
    dialog.current.showModal();
  }
  return (
    <div className="history-row">
      <button type="button" className={active ? 'is-active' : ''} aria-current={active || undefined} onClick={select}>{chat.title}</button>
      <button type="button" aria-label={`Настройки диалога «${chat.title}»`} onClick={open}>•••</button>
      <dialog ref={dialog} aria-label="Настройки диалога">
        {confirm ? <>
          <h2>Удалить диалог «{chat.title}»?</h2>
          <p>Восстановить переписку и вложения не получится.</p>
          <button type="button" onClick={() => dialog.current.close()}>Отмена</button>
          <button className="danger" type="button" onClick={() => { dialog.current.close(); remove(); }}>Удалить диалог</button>
        </> : (
          <form onSubmit={event => {
            event.preventDefault();
            if (!title.trim()) return;
            rename(title.trim());
            dialog.current.close();
          }}>
            <label>Название диалога
              <input value={title} maxLength={100} required onChange={event => setTitle(event.target.value)} />
            </label>
            <button className="primary" type="submit" disabled={!title.trim()}>Сохранить</button>
            <button type="button" onClick={() => dialog.current.close()}>Отмена</button>
            <button className="danger" type="button" onClick={() => setConfirm(true)}>Удалить…</button>
          </form>
        )}
      </dialog>
    </div>
  );
}

export function MessageMeta({ message }) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2300);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message.text);
      setStatus('Скопировано');
    } catch {
      setStatus('Нет доступа к буферу обмена');
    }
  }
  const date = message.sentAt && new Date(message.sentAt);
  return (
    <div className="message-meta">
      <span>{message.role === 'user' ? 'Ты' : 'AI-наставник'}</span>
      {date && <time dateTime={date.toISOString()} title={date.toLocaleString('ru-RU')}>
        {date.toLocaleTimeString('ru-RU', { hour:'2-digit', minute:'2-digit' })}
      </time>}
      {message.role === 'assistant' && <button type="button" onClick={copy}>{status || 'Копировать'}</button>}
    </div>
  );
}

// Store binary attachments separately from the text history.
export function attachmentStore(action, id, file) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('present-chat-files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('files', action === 'get' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('files');
      const result = action === 'put' ? store.put(file, id) : store[action](id);
      tx.oncomplete = () => { db.close(); resolve(result.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export function Attachment({ file, message, clear }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    let url;
    let disposed = false;
    setPreview(null);
    async function load() {
      const blob = file || (message?.fileId && await attachmentStore('get', message.fileId));
      if (!blob || disposed) return;
      url = URL.createObjectURL(blob);
      setPreview({ url, image: blob.type.startsWith('image/') });
    }
    load().catch(() => setPreview(null));
    return () => { disposed = true; if (url) URL.revokeObjectURL(url); };
  }, [file, message?.fileId]);
  const name = file?.name || message?.attachment;
  return (
    <div className="file-preview">
      {preview ? <a href={preview.url} target="_blank" rel="noopener noreferrer" title="Открыть файл">
        {preview.image ? <img src={preview.url} alt="" /> : <b>PDF</b>}
        <span>{name}</span>
      </a> : <span>{name}</span>}
      {clear && <button type="button" aria-label="Убрать файл" onClick={clear}>×</button>}
    </div>
  );
}

export function ChatReply({ message, resolveSuggestion }) {
  const [typing, setTyping] = useState(() => message.sentAt > Date.now());
  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyping(false), Math.max(0, message.sentAt - Date.now()));
    return () => clearTimeout(timer);
  }, [typing, message.sentAt]);
  return (
    <div className={`chat-message chat-message--${message.role}`}>
      {typing ? <div className="chat-typing">AI-наставник печатает <i/><i/><i/></div> : <>
        <div className="chat-bubble">
          {message.text && <p>{message.text}</p>}
          {message.attachment && <Attachment message={message}/>}
        </div>
        <MessageMeta message={message}/>
        {message.cardSuggestion && !message.resolved && <div className="chat-confirm">
          <button type="button" onClick={() => resolveSuggestion(message,true)}>Сохранить в карту</button>
          <button type="button" onClick={() => resolveSuggestion(message,false)}>Пока не нужно</button>
        </div>}
      </>}
    </div>
  );
}
