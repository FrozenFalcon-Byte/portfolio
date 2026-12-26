import { HERO } from '../content/site';
import PageHead from '../components/PageHead';

export default function Home() {
  return <PageHead title={HERO.headline} lead={HERO.lead} />;
}
