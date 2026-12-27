import Hero from '../about/Hero';
import Intro from '../about/Intro';
import Records from '../about/Records';
import Story from '../about/Story';
import Badges from '../about/Badges';
import '../styles/about.css';

export default function About() {
  return (
    <>
      <div className="ab-top"><Hero /><Intro /></div>
      <Records />
      <Story />
      <Badges />
    </>
  );
}
