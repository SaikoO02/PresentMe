const express = require('express');
const path = require('node:path');
const app = express();
app.use('/api/chat', require('./chat.cjs')());
app.use(express.static(path.join(__dirname, '..', 'docs')));
const port = Number(process.env.PORT || 3000);
app.listen(port, '127.0.0.1', () => console.log('Present.me http://127.0.0.1:'+port));
