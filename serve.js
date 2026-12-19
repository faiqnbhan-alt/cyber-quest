// Tiny static server with no dependencies.
//   node serve.js          open on this computer only
//   node serve.js --phone  also open for phones on the same Wi-Fi
//   node serve.js 8090     use another port
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const phone = process.argv.includes('--phone'), port = Number(process.argv.find(a => /^\d+$/.test(a)) || process.env.PORT) || 8080, root = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.md': 'text/plain' };
http.createServer((req, res) => {
  let p;
  try { p = path.normalize(path.join(root, decodeURIComponent(req.url.split('?')[0]))); } catch { res.writeHead(400); return res.end('Bad request'); }
  if (p !== root && !p.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  if (p.endsWith(path.sep) || p === root) p = path.join(p, 'index.html');
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': (types[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end(data);
  });
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Try another one: node serve.js 8090` : e.message); process.exit(1); })
  .listen(port, phone ? '0.0.0.0' : '127.0.0.1', () => {
    console.log(`Cyber Quest is ready: http://localhost:${port}`);
    if (phone) Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).forEach(i => console.log(`On your phone: http://${i.address}:${port}`));
  });
