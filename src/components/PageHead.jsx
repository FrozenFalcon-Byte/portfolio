import Title from './Title';

/* Heading left, one paragraph right, sitting on the first grid line. */
export default function PageHead({ title, lead, children }) {
  return (
    <section className="ph">
      <div className="ph-row wrap"><Title text={title} />{lead && <p className="lead">{lead}</p>}</div>
      <div className="ph-grid">
        <i className="ln-x" /><i className="ln-y ln-y--l" /><i className="ln-y ln-y--r" />
        <i className="sq sq--l" /><i className="sq sq--r" />
        <div className="ph-body">{children}</div>
      </div>
    </section>
  );
}
