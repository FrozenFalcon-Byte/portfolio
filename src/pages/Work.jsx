import React from 'react';
import { WORK_PAGE } from '../content/site';
import { PROJECTS } from '../content/projects';
import { Display, Pill, DrawPath } from '../ds';
import { ProjectSelector } from '../components/Reel';

/* two26's Work page: a big two-tone title over a thick drawn loop, a
   short intro, then the work. The work is v1's reel, kept. */
const LOOP = 'M-20 220 C 160 40, 360 40, 420 160 C 480 280, 300 330, 280 220 C 260 110, 520 40, 700 130 S 980 300, 1180 120 S 1420 60, 1480 180';

const Work = () => (
  <>
    <section className="pg-head">
      <DrawPath className="pg-loop" d={LOOP} viewBox="0 0 1440 340" width={34} start="top 90%" preserve="none" />
      <Display as="h1" size="xl" duo play="reveal" lines={WORK_PAGE.title} />
      <div className="pg-pills">
        {WORK_PAGE.stickers.map((s, i) => <Pill key={s.text} tone={s.tone} tilt={s.tilt} size="lg" delay={0.4 + i * 0.1}>{s.text}</Pill>)}
        <Pill tone="violet" tilt={-3} size="lg" delay={0.6}>{PROJECTS.length} builds</Pill>
      </div>
      <p className="ds-lead pg-intro">{WORK_PAGE.intro}</p>
    </section>
    <section className="sel sel--page" aria-label="Projects">
      <ProjectSelector />
    </section>
  </>
);

export default Work;
