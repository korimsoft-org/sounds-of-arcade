import type {ReactNode} from 'react';
import AppTitle from '../app-title/AppTitle.tsx';
import './Page.css';

type PageProps = {
  title: string;
  children: ReactNode;
  // Floats at the bottom of the window, over the content.
  overlay?: ReactNode;
};

function Page(props: PageProps) {
  return (
    <main className={props.overlay ? 'page has-overlay' : 'page'}>
      <AppTitle title={props.title} />
      {props.children}
      {props.overlay && <div className="page-overlay">{props.overlay}</div>}
    </main>
  );
}

export default Page;
