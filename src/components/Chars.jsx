/* Text split so each letter can move. Read it with aria-label on the parent. */
export default function Chars({ text }) {
  let n = 0;
  return text.split(' ').map((w, i) => (
    <span key={i} className="wd">
      {[...w].map((c, k) => <span key={k} className="ch-box"><span className="ch" style={{ '--i': n++ }}>{c}</span></span>)}
      {' '}
    </span>
  ));
}
