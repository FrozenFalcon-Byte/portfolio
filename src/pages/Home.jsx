import Building from '../home/Building';
import Teaser from '../work/Teaser';
import HowIWork from '../sections/HowIWork';
import Skills from '../sections/Skills';
import Ask from '../sections/Ask';
import '../styles/home.css';

export default function Home() {
  return (
    <>
      <Building />
      <div id="after" tabIndex={-1} />
      <Teaser />
      <HowIWork />
      <Skills />
      <Ask />
    </>
  );
}
