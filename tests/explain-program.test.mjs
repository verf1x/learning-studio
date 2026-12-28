import test from 'node:test'
import assert from 'node:assert/strict'
import { render } from '../skills/explain-program/scripts/render.mjs'

const hint = { from: 1, title: 'sum', text: 'Сумма' }
const page = hints => render('a\nb', 'demo', {title:'Разбор', hints})

test('Ranges are inclusive, can overlap and need distinct valid anchors', () => {
  assert.doesNotThrow(() => page([{...hint,to:2},{...hint,from:2}]))
  for(const hints of [[],[hint,hint],...[{from:0},{from:1.5},{to:3},{to:0},{text:''}].map(h=>[{...hint,...h}])])
    assert.throws(() => page(hints))
})

test('Source and comments remain inert and retain indentation and blank lines', () => {
  const payload = '</script><img src=x onerror=alert(1)>'
  const html = render('  a\r\n\r\n'+payload+'\r\n', 'demo', {
    title:payload, comments:{3:payload}, hints:[hint]
  })
  assert.ok(!html.includes(payload))
  const data = JSON.parse(html.split('id="data">')[1].split('</script>')[0])
  assert.deepEqual(data.lines,['  a','',payload])
  assert.equal(data.comments[3],payload)
  assert.ok(html.includes('data:font/woff2;base64,'))
})

test('Invalid comments and unsafe external links fail before export', () => {
  for (const extra of [{comments:{2:'x'}},{sources:[{title:'x',url:'javascript:alert(1)'}]}])
    assert.throws(()=>render('a','demo',{title:'x',hints:[hint],...extra}))
})
