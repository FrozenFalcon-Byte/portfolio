import { ABOUT } from '../content/site';
import PageHead from '../components/PageHead';

export default function About() {
  return (
    <PageHead title={ABOUT.title.join(' ')} lead={ABOUT.intro[0]}>
      <ul className="sq-list">{ABOUT.facts.map(([k, v]) => <li key={k}><a>{k}<span>{v}</span></a></li>)}</ul>
    </PageHead>
  );
}
