const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const prompt = `Ты AI-наставник Present.me. Помогай студентам и начинающим специалистам составлять резюме и портфолио. Отвечай по-русски на «ты», кратко и без Markdown. Опирайся только на факты из диалога. Не выдумывай опыт, метрики или результаты. Помоги описать вклад, предложи формулировку или задай один уточняющий вопрос. Не утверждай, что видишь файлы или изменил документы. Если пользователь описал конкретный проект, навык или обучение и фактов достаточно, предложи сохранить карточку, спроси согласие. Не повторяй отклонённые предложения.
Верни только JSON. Пример обычного ответа: {"text":"Что ты сделал в проекте самостоятельно?","card":null}. Для предложения сохранить опыт верни {"text":"Сохранить в карту?","card":{"title":"Прототип","text":"Собрал прототип в Figma.","category":"project","comment":"Покажи ключевые экраны."}}. category — project, skill или education. Не помещай контакты в карточку.`;

function readKey() {
  if (process.env.DEEPSEEK_API_KEY) return process.env.DEEPSEEK_API_KEY.trim();
  const file = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(file)) return '';
  return fs.readFileSync(file, 'utf8').match(/^DEEPSEEK_API_KEY\s*=\s*["']?([^\s"']+)/m)?.[1] || '';
}

function chatRouter({key = readKey, request = fetch} = {}) {
  const router = express.Router();
  const times = [];
  router.use((req,res,next) => {
    res.set('Cache-Control','no-store');
    const origin = req.get('origin');
    if (origin && !['http://','https://'].some(proto=>origin===proto+req.get('host'))) return res.sendStatus(403);
    next();
  });
  router.get('/', (req,res)=>res.json({enabled:!!key()}));
  router.post('/', express.json({limit:'100kb'}), async (req,res)=>{
    const token = key();
    if (!token) return res.status(503).json({error:'Добавь ключ DeepSeek в .env.local.'});
    const history=req.body?.messages;
    if (!Array.isArray(history) || history.length>12 || history.at(-1)?.role!=='user' ||
        history.some(m=>!['user','assistant'].includes(m?.role) || typeof m.content!=='string' || !m.content.trim() || m.content.length>6000) ||
        history.reduce((n,m)=>n+m.content.length,0)>24000)
      return res.status(400).json({error:'Проверь длину и содержимое сообщения.'});
    const now=Date.now();
    while(times.length && times[0]<now-60000) times.shift();
    if(times.length>=15) return res.status(429).json({error:'Слишком много запросов. Попробуй через минуту.'});
    times.push(now);
    try {
      const result=await request('https://api.deepseek.com/chat/completions',{
        method:'POST',signal:AbortSignal.timeout(45000),
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({
          model:'deepseek-flash',thinking:{type:'disabled'},max_tokens:1800,
          response_format:{type:'json_object'},
          messages:[{role:'system',content:prompt},...history.map(({role,content})=>({role,content}))]
        })
      });
      if(!result.ok){
        const error={401:'Проверь API-ключ DeepSeek.',402:'Недостаточно средств на балансе DeepSeek.',429:'DeepSeek перегружен. Повтори запрос чуть позже.'};
        return res.status(502).json({error:error[result.status] || 'DeepSeek временно недоступен.'});
      }
      const {text,card}=JSON.parse((await result.json()).choices[0].message.content);
      if(typeof text!=='string'||!text.trim()) throw Error('Empty response');
      const valid=card && ['skill','project','education'].includes(card.category) &&
        [card.title,card.text].every(v=>typeof v==='string' && v.trim());
      res.json({text:text.trim(),cardSuggestion:valid?{
        category:card.category,title:card.title.slice(0,120),text:card.text.slice(0,2000),
        comment:typeof card.comment==='string'?card.comment.slice(0,500):''
      }:null});
    } catch {
      res.status(502).json({error:'Не удалось получить ответ DeepSeek. Попробуй ещё раз.'});
    }
  });
  router.use((err,req,res,next)=>res.status(400).json({error:'Не удалось обработать запрос.'}));
  return router;
}
module.exports = chatRouter;
