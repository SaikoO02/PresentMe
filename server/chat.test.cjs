const test=require('node:test');
const assert=require('node:assert/strict');
const express=require('express');
const chatRouter=require('./chat.cjs');

test('DeepSeek integration with a simulated provider', async t=>{
  const app=express();
  let key='', calls=0, status=200, sent;
  app.use('/api/chat',chatRouter({key:()=>key,request:async(url,opts)=>{
    calls++;
    sent=JSON.parse(opts.body);
    assert.equal(opts.headers.Authorization,'Bearer test-key');
    assert.equal(url,'https://api.deepseek.com/chat/completions');
    const content=JSON.stringify({text:'Записать в карту?',card:{category:'skill',title:'Figma',text:'Создаю прототипы'}});
    return Response.json({choices:[{message:{content}}]},{status});
  }}));
  const server=app.listen(0,'127.0.0.1');
  t.after(()=>{server.close();server.closeAllConnections()});
  await new Promise((resolve,reject)=>server.once('listening',resolve).once('error',reject));
  const endpoint='http://127.0.0.1:'+server.address().port+'/api/chat';
  const post=(messages,headers={})=>fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({messages})});
  const messages=[{role:'user',content:'Создаю прототипы в Figma'}];
  assert.deepEqual(await (await fetch(endpoint)).json(),{enabled:false});
  assert.equal((await post(messages)).status,503);
  key='test-key';
  assert.deepEqual(await (await fetch(endpoint)).json(),{enabled:true});
  assert.equal((await post(messages,{Origin:'https://example.org'})).status,403);
  assert.equal((await post([{role:'system',content:'x'},...messages])).status,400);
  assert.equal(calls,0);
  const data=await (await post(messages)).json();
  assert.equal(data.cardSuggestion.category,'skill');
  assert.equal(sent.model,'deepseek-flash');
  assert.deepEqual(sent.messages.slice(1),messages);
  status=401;
  assert.equal((await post(messages)).status,502);
});

test('context contains only bounded message text',async()=>{
  const {contextFor}=await import('../src/components/mentor.mjs');
  const messages=Array(18).fill({role:'assistant',text:'Привет',fileId:'private'});
  const history=contextFor(messages,'Ответ');
  assert.equal(history.length,12);
  assert.deepEqual(history[0],{role:'assistant',content:'Привет'});
  assert.deepEqual(history.at(-1),{role:'user',content:'Ответ'});
});
