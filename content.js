export const template = document.documentElement.hasAttribute('data-portable')
  ? '<!doctype html>' + document.documentElement.outerHTML
  : ''
export const chapters = [
  {
    title: 'Electronics',
    headline: 'Little <br>machines',
    art: 'bot',
    text: 'I like seeing an idea move. A pair of wheels, a motor or a joint is often where I start.',
    ideas: [
      ['car', 'Mini car', 'How tight a turn can a little two-motor car make?'],
      ['bot', 'Desk robot', 'A small companion that looks up when a hand comes close.'],
      [
        'hand',
        'Robotic hand',
        'Pulling a single thread to curl a mechanical finger, then letting it spring back.',
      ],
      ['led', 'Light sensor', 'A night light that responds to the shadows on my desk.'],
    ],
  },
  {
    title: 'Drawing',
    headline: 'On <br>paper',
    art: 'pencil',
    text: 'A pencil and a blank page. I like drawing small details, especially the lines around an eye.',
    ideas: [
      ['eye', 'Expressions', 'How much of an expression can I capture with just one eye?'],
      ['land', 'Landscapes', 'A horizon, a few shapes and the space between them.'],
      ['pencil', 'Line studies', 'Finding the edges of everyday things without lifting the pencil.'],
    ],
  },
  {
    title: 'Design',
    headline: 'Digital <br>design',
    art: 'disk',
    text: 'I take sketches into Illustrator and Photoshop to try different shapes, lettering and colour combinations.',
    ideas: [['disk', 'Retro graphics', 'A set of desktop icons built from a tiny grid.']],
  },
  {
    title: 'Embroidery',
    headline: 'Hand <br>stitching',
    art: 'hoop',
    text: 'With embroidery, each line is a choice about colour, texture and where the next stitch should land.',
    ideas: [['hoop', 'Flower hoop', 'A small floral motif with a satin stitch for the petals.']],
  },
  {
    title: 'Crochet',
    headline: 'Loop by <br>loop',
    art: 'yarn',
    text: 'One hook and a length of yarn can turn a flat circle into a tiny character. That’s what I love about crochet.',
    ideas: [['yarn', 'Soft shapes', 'A pocket-sized crocheted version of Pip, my desktop robot.']],
  },
]
export const initial = JSON.parse(document.querySelector('#seed').textContent)
export const data = { email: 'sujaypaul.builds@gmail.com', portrait: '', items: [], ...initial }
