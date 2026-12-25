import './AppTitle.css';

type AppTitleProps = {
  title: string;
};

function AppTitle(props: AppTitleProps) {
  return <h1 className="app-title">{props.title}</h1>;
}

export default AppTitle;
