// Draw the artwork on a real 32 × 32 grid. Each square is one pixel.
export function sprite(name, pixels=false) {
  const ink = '#091315',
    cream = '#fff6d6',
    red = '#ff3831',
    pink = '#e77e44',
    blue = '#39859e',
    sea = '#46b397',
    gold = '#ffbf24',
    white = '#ffffff',
    green = '#00875b',
    lilac = '#659c97',
    grey = '#a5a4ba'
  const a = Array.from({ length: 32 }, () => Array(32).fill(''))
  function box(x, y, w, h, c = ink) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (a[j] && i >= 0 && i < 32) a[j][i] = c
  }
  function oval(x, y, r, c = ink, v = r) {
    for (let i = -r; i <= r; i++)
      for (let j = -v; j <= v; j++) if ((i / r) ** 2 + (j / v) ** 2 < 1.08) box(i + x, j + y, 1, 1, c)
  }
  function line(x, y, X, Y, c = ink, k = 1) {
    let n = Math.max(Math.abs(X - x), Math.abs(Y - y))
    for (let t = 0; t <= n; t++)
      box(Math.round(x + ((X - x) * t) / n), Math.round(y + ((Y - y) * t) / n), k, k, c)
  }
  function frame(x, y, w, h, c) {
    box(x, y, w, h)
    box(x + 1, y + 1, w - 2, h - 2, c)
  }
  function bloom(x, y) {
    for (const [dx, dy] of [
      [-3, 0],
      [3, 0],
      [0, 3],
      [0, -3],
    ])
      oval(x + dx, y + dy, 2, red)
    oval(x, y, 2, gold)
    box(x - 1, y - 1, 1, 1, white)
  }
  switch (name) {
    case 'bot': {
      const steel='#51737a',lit='#a7c4bc',amber='#ff9d2f',dark='#233e46',orange='#ba4b22'
      line(8,4,8,14,lit)
      frame(7,3,3,3,amber)
      box(9,4,1,1,cream)
      frame(1,12,30,7,steel)
      for(const x of [2,28]){
        box(x,13,2,3,lit)
        box(x,16,2,2,dark)
      }
      frame(5,8,22,13,orange)
      frame(7,7,18,15,amber)
      box(6,9,20,10,amber)
      box(8,8,16,1,cream)
      box(6,10,1,8,gold)
      box(24,10,2,9,orange)
      box(7,19,18,1,orange)
      frame(8,10,16,9,dark)
      box(10,11,12,6)
      for(const x of [11,18]){
        box(x,12,3,4,'#44c8bc')
        box(x,12,3,2,'#b8fff0')
        box(x,12,1,1,white)
      }
      frame(10,21,12,4,steel)
      box(8,24,16,3)
      for(const x of [4,21]){
        frame(x,21,7,8,dark)
        for(const j of [22,24,26])box(x+1,j,5,1,steel)
        box(x+1,22,1,6,lit)
      }
      frame(11,23,10,4,orange)
      for(const x of [12,14,16])box(x,24,1,2,gold)
      box(19,24,1,1,cream)
      break
    }
    case 'car':
      line(18, 16, 24, 4, ink, 2)
      oval(25, 5, 2, red)
      frame(10, 10, 12, 8, red)
      box(12, 12, 8, 4, cream)
      box(16, 12, 1, 4)
      frame(4, 16, 24, 7, red)
      box(5, 17, 22, 1, '#ff9968')
      box(5, 19, 3, 2, gold)
      box(23, 19, 4, 1, cream)
      for (const x of [9, 23]) {
        oval(x, 23, 4)
        oval(x, 23, 2, grey)
        box(x, 23, 1, 1)
      }
      break
    case 'hand':
      ;[9, 4, 6, 10].forEach((y, i) => {
        const x = 7 + i * 5
        frame(x, y, 5, 20 - y, grey)
        box(x + 1, y + 1, 1, 15 - y, white)
        box(x, y + 4, 4, 1)
      })
      frame(6, 17, 21, 8, cream)
      frame(10, 23, 13, 6, blue)
      line(3, 14, 9, 19, ink, 5)
      line(4, 15, 9, 20, grey, 3)
      oval(17, 20, 2, blue)
      box(12, 25, 3, 1, white)
      break
    case 'led':
      oval(16, 12, 9)
      oval(16, 12, 8, red)
      box(7, 12, 19, 9)
      box(8, 11, 17, 9, red)
      box(10, 10, 2, 6, white)
      box(12, 7, 3, 3, white)
      frame(5, 19, 23, 4, '#c92b32')
      box(11, 23, 2, 7)
      box(19, 23, 2, 5)
      break
    case 'pencil':
      line(7, 19, 22, 4, ink, 6)
      line(7, 20, 22, 5, gold, 4)
      line(8, 22, 22, 8, '#f47a1e', 2)
      line(8, 19, 20, 7, white)
      line(20, 6, 25, 11, ink, 2)
      line(22, 4, 27, 9, ink, 2)
      line(23, 4, 27, 8, pink, 2)
      for (let j = 0; j < 8; j++) {
        box(5 - Math.floor(j / 4), 20 + j, 9 - j, 1)
        if (j < 5) box(6, 20 + j, 7 - j, 1, '#ffcc98')
      }
      box(3, 27, 3, 2)
      break
    case 'eye':
      for (let x = -13; x <= 13; x++) {
        let h = 8 - Math.floor(0.044 * x * x)
        box(16 + x, 16 - h, 1, 2 * h + 1)
        if (h > 2) box(16 + x, 18 - h, 1, h * 2 - 3, white)
      }
      oval(16, 16, 6)
      oval(16, 16, 5, blue)
      oval(16, 16, 3)
      box(17, 13, 3, 3, white)
      box(14, 18, 1, 1, white)
      break
    case 'land':
      frame(3, 5, 26, 22, blue)
      oval(21, 11, 4, gold)
      for (let x = 4; x < 28; x++) {
        let y = 11 + Math.abs(x - 12)
        if (y < 26) box(x, y, 1, 26 - y, ink)
        if (y < 17) box(x, y, 1, 2, cream)
        let v = 16 + Math.round(Math.sin(x * 0.2) * 3)
        if (x > 14) box(x, v, 1, 26 - v, sea)
      }
      break
    case 'disk':
      frame(5, 4, 22, 24, lilac)
      box(5, 4, 20, 2)
      box(25, 4, 2, 2, '')
      box(6, 6, 1, 19, pink)
      frame(10, 4, 13, 9, grey)
      box(18, 6, 3, 6)
      frame(8, 16, 16, 12, cream)
      box(9, 17, 14, 3, red)
      box(11, 22, 10, 1)
      box(11, 24, 7, 1)
      break
    case 'hoop':
      frame(13, 1, 7, 6, gold)
      oval(16, 17, 12)
      oval(16, 17, 11, gold)
      oval(16, 17, 10)
      oval(16, 17, 9, cream)
      line(16, 13, 16, 24, green, 2)
      line(16, 23, 11, 19, green, 2)
      line(17, 22, 21, 18, sea, 2)
      bloom(16, 14)
      break
    case 'yarn':
      line(6, 4, 23, 23, ink, 2)
      line(24, 4, 10, 19, ink, 2)
      oval(5, 4, 2)
      oval(25, 4, 2)
      line(19, 26, 28, 26, ink, 2)
      box(28, 22, 2, 5)
      oval(15, 18, 11)
      oval(15, 18, 10, pink)
      for (let i = 0; i < 3; i++) {
        line(8 + i * 3, 11 - i, 22 + i, 22 - i * 3, '#9d4834')
        line(6 + i, 18 + i * 3, 11 + i * 2, 14 + i * 2, '#9d4834')
        line(11 + i * 3, 26, 17 + i * 2, 19 + i * 2, '#9d4834')
      }
      line(11, 11, 14, 10, white)
      break
  }
  if(pixels)return a
  const d = {}
  a.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c) d[c] = (d[c] || '') + 'M' + x + ' ' + y + 'h1v1h-1Z'
    }),
  )
  return (
    '<svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">' +
    Object.entries(d)
      .map(([c, p]) => '<path fill="' + c + '" d="' + p + '"/>')
      .join('') +
    '</svg>'
  )
}
