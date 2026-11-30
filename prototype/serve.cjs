const http = require(`node:http`)
const fs = require(`node:fs`)
const path = require(`node:path`)
const root = path.resolve(
  process.env.PROTOTYPE_OUTPUT || path.join(__dirname, `dist`)
)
const port = Number(process.env.PORT || 4175)
const types = {
  ".html": `text/html`,
  ".js": `text/javascript`,
  ".mjs": `text/javascript`,
  ".css": `text/css`,
  ".json": `application/json`,
  ".woff2": `font/woff2`,
  ".ttf": `font/ttf`,
  ".otf": `font/otf`,
  ".png": `image/png`,
  ".md": `text/plain;charset=utf-8`,
}
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(
    new URL(req.url, `http://localhost`).pathname
  )
  if (pathname === `/demo`) {
    const url = new URL(req.url, `http://localhost`)
    res.writeHead(302, { Location: `/demo/${url.search}` }).end()
    return
  }
  const target = path.resolve(
    root,
    `.${pathname.endsWith(`/`) ? `${pathname}index.html` : pathname}`
  )
  if (target !== root && !target.startsWith(root + path.sep)) {
    res.writeHead(403).end()
    return
  }
  fs.readFile(target, (err, data) => {
    if (err) {
      res.writeHead(404).end(`Not found`)
      return
    }
    res.writeHead(200, {
      "Content-Type": types[path.extname(target)] || `application/octet-stream`,
      "Cache-Control": `no-store`,
    })
    res.end(data)
  })
})
server.listen(port, `127.0.0.1`, () =>
  console.log(`Typography lab: http://127.0.0.1:${port}`)
)
