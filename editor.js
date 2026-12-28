import { initial, data, chapters, template } from './content.js'
import { $, all } from './start.js'
import { download, updateMail } from './fun.js'
import { portrait } from './art.js'
function refresh() {
  const avatar = $('#portrait')
  const current=avatar.querySelector('.currentArt')
  if (data.portrait) {
    const img = new Image()
    img.alt = 'Sujay Paul'
    img.src = data.portrait
    avatar.replaceChildren(img)
  } else avatar.innerHTML = portrait
  if(current)avatar.prepend(current)
  updateMail()
  all('.folderLink').forEach((b, i) => {
    const photos = data.items.filter((item) => item.chapter === i)
    b.lastChild.textContent = chapters[i].title + (photos.length ? ' (' + photos.length + ')' : '') + ' ↗'
  })
}
const idb = 'SujayPortfolio-v2'
function store(mode, record) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(idb, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('profile')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('profile', mode),
        st = tx.objectStore('profile')
      const op = record ? st.put(record, 'main') : st.get('main')
      tx.oncomplete = () => {
        db.close()
        resolve(op.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
function options(i = 0) {
  return chapters
    .map((c, j) => '<option value="' + j + '" ' + (j === i ? 'selected' : '') + '>' + c.title + '</option>')
    .join('')
}
async function resize(file) {
  if (!file.type.startsWith('image/') || file.type.includes('svg'))
    throw Error('Choose a JPG, PNG or WebP image.')
  const image = new Image()
  image.src = URL.createObjectURL(file)
  try {
    await image.decode()
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.9)
  } finally {
    URL.revokeObjectURL(image.src)
  }
}
export function initEditor() {
  refresh()
  if (initial.shared) {
    $('[data-edit]').remove()
    return
  }
  const load = store('readonly')
    .then((saved) => {
      if (saved) {
        Object.assign(data, saved)
        refresh()
      }
    })
    .catch(() => {})
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog class="window editor">
 <div class="titlebar">Edit portfolio<button class="bevel" data-close aria-label="Close editor">×</button></div>
 <form>
 <p>Saved in this browser. Export a visitor copy to share your changes.</p>
 <label>Public email<input type="email" name="email" placeholder="Add your email"></label>
 <div class="editphoto"><div></div><label class="bevel">Change portrait<input type="file" name="face" accept="image/png,image/jpeg,image/webp"></label><button class="bevel" type="button" id="defaultPortrait">Use avatar</button></div>
 <h3>Work folders</h3>
 <div class="addfile"><select name="folder" aria-label="Upload folder">${options()}</select>
 <label class="bevel">+ Add images<input type="file" name="images" multiple accept="image/png,image/jpeg,image/webp"></label></div>
 <div class="uploads"></div>
 <div class="saveRow"><output aria-live="polite"></output><button type="submit" class="action">Save changes</button><button type="button" id="export" class="bevel">Export HTML ↓</button></div>
 </form></dialog>`,
  )
  const dialog = $('.editor'),
    form = $('.editor form'),
    output = $('.editor output'),
    rows = $('.uploads')
  let draft,
    busy = false
  $('[data-edit]').onclick = async () => {
    await load
    draft = structuredClone(data)
    form.elements.email.value = draft.email
    output.textContent = ''
    render()
    dialog.showModal()
    form.scrollTop = 0
  }
  function face() {
    const wrap = $('.editphoto div')
    if (draft.portrait) {
      const img = new Image()
      img.src = draft.portrait
      wrap.replaceChildren(img)
    } else wrap.innerHTML = portrait
  }
  function render() {
    face()
    rows.replaceChildren()
    draft.items.forEach((item, i) => {
      const row = document.createElement('div')
      row.className = 'entry'
      row.innerHTML =
        '<img alt=""><div><select aria-label="Category">' +
        options(item.chapter) +
        '</select><input required maxlength="75" placeholder="Project title" aria-label="Title"><textarea maxlength="650" placeholder="Describe your work" aria-label="Description"></textarea></div><button type="button" aria-label="Remove image" class="bevel">×</button>'
      row.querySelector('img').src = item.src
      row.querySelector('button').onclick = () => {
        draft.items.splice(i, 1)
        render()
      }
      row.querySelector('select').onchange = (e) => (item.chapter = Number(e.target.value))
      for (const [key, tag] of [
        ['name', 'input'],
        ['caption', 'textarea'],
      ]) {
        const el = row.querySelector(tag)
        el.value = item[key]
        el.oninput = () => (item[key] = el.value)
      }
      rows.append(row)
    })
  }
  $('#defaultPortrait').onclick = () => {
    draft.portrait = ''
    face()
  }
  function block(on) {
    busy = on
    all('.editor button,.editor input[type="file"]').forEach((b) => (b.disabled = on))
  }
  dialog.oncancel = (e) => {
    if (busy) e.preventDefault()
  }
  form.onchange = async (e) => {
    if (e.target.type !== 'file' || !e.target.files.length) return
    const folder = Number(form.elements.folder.value)
    block(true)
    output.textContent = 'Preparing images…'
    try {
      for (const file of e.target.files) {
        const src = await resize(file)
        if (e.target.name === 'face') draft.portrait = src
        else
          draft.items.push({
            src,
            name: file.name.replace(/\.[^.]+$/, '').slice(0, 75),
            caption: '',
            chapter: folder,
          })
      }
      output.textContent = 'Ready to save.'
    } catch {
      output.textContent = 'Could not read an image. Try JPG, PNG or WebP.'
    } finally {
      e.target.value = ''
      block(false)
      render()
    }
  }
  async function save() {
    draft.email = form.elements.email.value.trim()
    Object.assign(data, structuredClone(draft))
    refresh()
    try {
      await store('readwrite', structuredClone(data))
      output.textContent = 'Saved in this browser.'
    } catch {
      output.textContent = 'Session only. Export a copy before leaving.'
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    block(true)
    await save()
    block(false)
  }
  $('#export').onclick = async () => {
    if (!form.reportValidity()) return
    block(true)
    try {
      await save()
      let source = template
      if (!source) {
        const req = await fetch(import.meta.env.DEV ? '/dist/portfolio.txt' : './portfolio.txt')
        source = await req.text()
      }
      if (!source.includes('data-portable')) throw Error('Missing template')
      const seed = JSON.stringify({ ...data, shared: true }).replaceAll('<', '\\u003c')
      const html = source.replace(
        /(<script id="seed" type="application\/json">)[\s\S]*?(<\/script>)/,
        (_, a, b) => a + seed + b,
      )
      download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'Sujay-Paul-Portfolio.html')
      output.textContent = 'Visitor copy downloaded.'
    } catch {
      output.textContent = 'Export unavailable. Run npm run build to make a template.'
    } finally {
      block(false)
    }
  }
}
