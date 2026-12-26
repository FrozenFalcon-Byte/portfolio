import { Link, useParams } from 'react-router-dom';
import { PROJECTS, WORK_INTRO } from '../content/site';
import PageHead from '../components/PageHead';

/* Stand-in list until the clock and picker arrive. */
export default function Work() {
  const { id } = useParams();
  const p = PROJECTS.find((x) => x.id === id);
  return (
    <PageHead title={p ? p.title : 'Seven things I built'} lead={p ? p.desc : WORK_INTRO}>
      <ul className="sq-list">{PROJECTS.map((x) => <li key={x.id}><Link to={`/work/${x.id}`}>{x.title}<span>{x.kind}</span></Link></li>)}</ul>
    </PageHead>
  );
}
