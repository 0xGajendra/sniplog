const http = require('http');

const payload = JSON.stringify({
  message: 'test error from send_test',
  stack: 'Error: test\n    at send_test.js:1:1',
  url: 'http://localhost/test',
  ts: new Date().toISOString()
});

const options = {
  hostname: 'localhost',
  port: process.env.PORT || 3000,
  path: '/api/errors',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
    'Authorization': `Bearer ${process.env.PROJECT_API_KEY || 'dev-project-key'}`
  }
};

const req = http.request(options, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('response status', res.statusCode);
    console.log('body', data);
  });
});

req.on('error', err => console.error('request error', err));
req.write(payload);
req.end();
