// Soustava 200 – stavba prvků rozhraní bez innerHTML (standard I4 sw-standardy, 3.1): text se vkládá jako text,
// atributy přes setAttribute v zadaném pořadí, takže vznikne stejné HTML jako ze šablony. Příklad:
// h('div', { class: 'r' }, 'text', h('b', null, '…')). Děti mohou být pole (zploští se); null, undefined, false
// a prázdný řetězec se vynechají, číslo 0 ne (u čísel proto podmínku psát s ? :).
export function h(tag, attrs, ...deti) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
  for (const d of deti.flat(Infinity)) if (d != null && d !== false && d !== '') e.append(d);
  return e;
}
