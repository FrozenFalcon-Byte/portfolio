import { INDUSTRY, INDUSTRY_INTRO } from '../content/site';
import PageHead from '../components/PageHead';

export default function Industry() {
  return (
    <PageHead title="Where I’ve worked" lead={INDUSTRY_INTRO}>
      <ul className="sq-list">{INDUSTRY.map((x) => <li key={x.id}><a>{x.org}<span>{x.when}</span></a></li>)}</ul>
    </PageHead>
  );
}
