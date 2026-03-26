import { writeFileSync } from 'fs';

const res = await fetch('http://localhost:3000/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: [{ id: '1', role: 'user', parts: [{ type: 'text', text: 'Hello' }] }]
  })
});

const text = await res.text();
writeFileSync('api-response.txt', `Status: ${res.status}\n\n${text}`, 'utf-8');
console.log('Written to api-response.txt');
