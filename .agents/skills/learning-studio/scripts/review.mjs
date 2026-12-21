import { pathToFileURL } from 'node:url'

export const days = [1,3,7,14,30]
const levels = {recognize:1, explain:2, guided:3, verified:4, transfer:5, justify:6}
export function review(date, previous, result) {
  if (['lesson','unfinished','missed'].includes(result)) return null
  const d = new Date(date+'T00:00:00Z')
  const i = days.indexOf(previous)
  if (isNaN(+d) || d.toISOString().slice(0,10)!==date || (previous!==0 && i<0)
      || !(Object.hasOwn(levels,result) || result==='error')) throw new Error('Проверь дату, интервал и результат')
  const step = result==='guided' ? 0 : result==='error' ? i-1 :
    ['transfer','justify'].includes(result) ? i+1 : i
  const interval=days[Math.max(0,Math.min(days.length-1,step))]
  d.setUTCDate(d.getUTCDate()+interval)
  return {demonstrated:levels[result]??null, interval, last_review:date, next_review:d.toISOString().slice(0,10)}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [date, previous, result]=process.argv.slice(2)
  if(!result) console.log('YYYY-MM-DD, прежний интервал (0 для первой попытки), результат:', [...Object.keys(levels),'error','lesson','unfinished','missed'].join(', '))
  else console.log(JSON.stringify(review(date,Number(previous),result)))
}
