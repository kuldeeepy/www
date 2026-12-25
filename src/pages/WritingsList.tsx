import { Link } from "react-router-dom";

import PageTitle from "../components/PageTitle";
import { Section } from "../components/Section";
import SubPage from "../components/SubPage";
import usePageMeta from "../hooks/usePageMeta";
import { formatMonth } from "../lib/dates";
import { writings } from "../lib/writings";
import { PAGE_META } from "../site";

export default function WritingsList() {
  usePageMeta("/writings", PAGE_META["/writings"]);

  return (
    <SubPage>
      <Section gap="1rem">
        <PageTitle>Writings</PageTitle>
        <p style={{ color: "var(--body-color)" }}>
          Thinking out loud about building, startups, and whatever interesting is keeping me
          up at night.
        </p>

        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column" }}>
          {writings.map((w) => (
            <Link key={w.slug} to={`/writings/${w.slug}`} className="writing-row">
              <span className="writing-row-main">
                <span className="writing-title">{w.title}</span>
                {w.summary && <span className="writing-summary">{w.summary}</span>}
              </span>
              <span className="writing-date">{formatMonth(w.date)}</span>
            </Link>
          ))}
        </div>
      </Section>
    </SubPage>
  );
}
