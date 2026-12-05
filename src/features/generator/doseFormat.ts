/** „45 s", „1:30 min" */
export function formatSeconds(sec: number): string {
  if (sec < 60) return `${sec} s`
  const min = Math.floor(sec / 60)
  const rest = sec % 60
  return rest === 0 ? `${min} min` : `${min}:${String(rest).padStart(2, '0')} min`
}
