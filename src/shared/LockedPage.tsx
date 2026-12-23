import { withBase } from "./basePath";
import "./locked-page.css";

type LockedPageProps = {
  eyebrow: string;
  heading: string;
  story: string;
  action: string;
  path: string;
  navigate: (path: string) => void;
};

export function LockedPage({ eyebrow, heading, story, action, path, navigate }: LockedPageProps) {
  return (
    <main className="locked-page">
      <section className="locked-page__card">
        <p className="locked-page__eyebrow">{eyebrow}</p>
        <h1>{heading}</h1>
        <p className="locked-page__story">{story}</p>
        <a
          className="locked-page__action"
          href={withBase(path)}
          onClick={(event) => {
            event.preventDefault();
            navigate(path);
          }}
        >
          {action}
        </a>
      </section>
    </main>
  );
}
