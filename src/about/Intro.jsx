import { ABOUT, CONTACT, SOCIALS } from '../content/site';
import Btn from '../components/Btn';
import { openContact } from '../components/Contact';

const CV = SOCIALS.find((s) => s.href.endsWith('.pdf'));

/* The one-minute version: five facts along the fold, then two paragraphs. */
export default function Intro() {
  return (
    <section className="ab-in">
      <dl className="ab-facts">
        {ABOUT.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="ab-say">
        <p className="ab-big">{ABOUT.intro[0]}</p>
        <div className="ab-more">
          <p className="lead">{ABOUT.intro[1]}</p>
          <div className="ab-btns">
            <Btn onClick={openContact}>{CONTACT.title}</Btn>
            <Btn href={CV.href} down download="Ajinkya-Chavan-Resume.pdf">{CV.label}</Btn>
          </div>
        </div>
      </div>
    </section>
  );
}
