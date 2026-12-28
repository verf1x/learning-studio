const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(file, 'utf8')

test('README and gallery link to files in the release', () => {
  for (const file of ['README.md', 'docs/gallery.md', 'docs/visuals.md']) {
    for (const [, href] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(href)) continue
      const target = decodeURIComponent(href.split('#')[0])
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), target)), href)
    }
  }
})

test('All eleven skills and six roles are present', () => {
  for (const name of ['init-studio','learning-studio','explain-program','learning-infographic','learning-video','learning-html','learning-slides','librarian','concepts','impeccable','writing-for-agents']) {
    const file = 'skills/' + name + '/SKILL.md'
    assert.ok(read(file).includes('name: ' + name), file)
    assert.ok(read('README.md').includes(file), file)
  }
  for (const role of ['mentor','studio','researcher','practice_engineer','examiner','librarian']) {
    assert.ok(read('skills/learning-studio/roles/' + role + '.toml').length > 100)
  }
})

test('Each README diagram has a source and a full-size PNG', () => {
  for (const [source, image] of [['system','system'],['session','steps'],['roles','tree']]) {
    assert.ok(JSON.parse(read('docs/diagrams/' + source + '.json')).scene)
    const file = 'docs/diagrams/' + image + '-overview.png'
    assert.ok(read('README.md').includes(file))
    assert.equal(fs.readFileSync(file).readUInt32BE(16), 2880)
  }
})
