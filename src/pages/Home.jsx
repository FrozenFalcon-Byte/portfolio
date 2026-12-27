import Building from '../home/Building';
import Teaser from '../work/Teaser';
import '../styles/home.css';

export default function Home() {
  return (
    <>
      <Building />
      <div id="after" tabIndex={-1} />
      <Teaser />
    </>
  );
}
