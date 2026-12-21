// Local preview. The site itself can also run directly from index.html.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8'
}

const site = new Map([['/', 'index.html']])
for (const file of ['index.html', 'styles.css', 'app.js', 'preview.jpg', 'assets/mark.svg', 'assets/Meet-Parekh-Resume.pdf',
  'assets/ambience.js', 'assets/technologies.css',
  'assets/day.webp', 'assets/dusk.webp', 'assets/night.webp', 'assets/profile.jpg',
  'assets/projects/reviewlens.webp', 'assets/projects/crop-prices.webp',
  'assets/projects/contentnova.webp', 'assets/projects/researchpilot.webp',
  'assets/fonts/dm-sans.woff2', 'assets/fonts/newsreader-italic.woff2',
  'assets/fonts/DM-Sans-LICENSE.txt', 'assets/fonts/Newsreader-LICENSE.txt']) {
  site.set('/' + file, file)
}

const server = http.createServer((req, res) => {
  const file = site.get(req.url.split('?')[0])
  if (!file || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end('Not found')
  fs.readFile(path.join(__dirname, file), (error, data) => {
    if (error) return res.writeHead(404).end('Not found')
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)],
      'Content-Length': data.length,
      'Cache-Control': 'no-cache'
    })
    res.end(data)
  })
})
server.listen(Number(process.env.PORT || 4185), '127.0.0.1', () => {
  console.log('Portfolio preview at http://127.0.0.1:' + server.address().port)
})
