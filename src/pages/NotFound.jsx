import PageHead from '../components/PageHead';
import Btn from '../components/Btn';

export default function NotFound() {
  return <PageHead title="No room behind this door" lead="This page doesn’t exist, or it moved. Everything else is one click away."><Btn to="/">Go home</Btn></PageHead>;
}
