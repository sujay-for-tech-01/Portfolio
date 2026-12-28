import fs from 'node:fs'
const read = (path) => fs.readFileSync('dist/' + path, 'utf8')
const uri = (path) => {
  const type = {mp4:'video/mp4',wav:'audio/wav',pdf:'application/pdf',bin:'application/octet-stream',woff2:'font/woff2',glb:'model/gltf-binary',mp3:'audio/mpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml'}[path.split('.').pop()]
  return 'data:' + type + ';base64,' + fs.readFileSync('dist/' + path).toString('base64')
}
const original = read('index.html')
if (process.argv.includes('--portable')) {
let html = original
  .replace('<html lang="en">', '<html lang="en" data-portable>')
  .replaceAll('/heart.svg', uri('heart.svg'))
html = html.replace(
  /<link rel="stylesheet" crossorigin href="([^"]+)">/,
  (_, file) =>
    '<style>' + read(file).replace(/url\((\/[^)]+)\)/g, (_, path) => 'url(' + uri(path) + ')') + '</style>',
)
html = html.replace(
  /<script type="module" crossorigin src="([^"]+)"><\/script>/,
  (_, file) => '<script type="module">' + read(file).replaceAll('</script>', '<\\/script>') + '</script>',
)
for(const file of ['Sujay-Paul-CV.pdf','resume.png','reach.mp4','portrait.mp4','keys.wav','sujay.png','room.bin','player.glb','depth.png',...fs.readdirSync('dist').filter(f=>f.endsWith('.webp')), ...fs.readdirSync('dist/sound').map(f=>'sound/'+f)]) {
  html=html.replaceAll('/'+file,uri(file))
}
const license = fs
  .readdirSync('dist/licenses')
  .map((f) => read('licenses/' + f))
  .join('\n')
html = html.replace(
  '</body>',
  () => '<script type="text/plain" id="licenses">' + license + '</script></body>',
)
fs.writeFileSync('dist/portfolio.txt', html)
fs.writeFileSync('dist/Sujay-Paul.html', html)

}
const notFound=original.match(/<section id="broken"[\s\S]*?<\/style>/)[0].replace(' hidden','')
fs.writeFileSync('dist/404.html','<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>404 · Sujay Paul</title><style>*{box-sizing:border-box}</style>'+notFound)
fs.writeFileSync('dist/visitor.html',original.replace(/<script id="seed" type="application\/json">[\s\S]*?<\/script>/,'<script id="seed" type="application/json">{"shared":true}</script>'))

fs.copyFileSync('dist/visitor.html', 'dist/index.html')
