import type {ReactNode} from 'react';
import AppTitle from '../app-title/AppTitle.tsx';
import './Page.css';

type PageProps = {
  title: string;
  children: ReactNode;
};

function Page(props: PageProps) {
  return (
    <main className="page">
      <AppTitle title={props.title} />
      {props.children}
    </main>
  );
}

export default Page;
