export async function mentorEnabled() {
  if (location.protocol === 'file:' || location.hostname.endsWith('.github.io')) return false;
  const response = await fetch('/api/chat', {signal:AbortSignal.timeout(5000)});
  if (response.status === 404) return false;
  if (!response.ok) throw Error('Сервер чата недоступен');
  return (await response.json()).enabled === true;
}

export function contextFor(messages, text) {
  const history = [{role:'user',content:text}];
  let remaining = 24000 - text.length;
  for (const message of messages.slice(-11).reverse()) {
    if (!message.text?.trim()) continue;
    const content = message.text.slice(0,6000);
    if (content.length > remaining) break;
    remaining -= content.length;
    history.unshift({role:message.role,content});
  }
  return history;
}

export async function askMentor(messages, text) {
  if (text.length > 6000) throw Error('Сократи сообщение до 6000 символов.');
  const result = await fetch('/api/chat',{
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({messages:contextFor(messages,text)}),
    signal:AbortSignal.timeout(50000)
  });
  const data = await result.json();
  if (!result.ok || !data.text) throw Error(data.error || 'Нет ответа от DeepSeek.');
  return data;
}
