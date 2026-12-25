import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import PageTitle from "../components/PageTitle";
import { Section } from "../components/Section";
import SubPage from "../components/SubPage";
import usePageMeta from "../hooks/usePageMeta";
import { formatFull } from "../lib/dates";
import { getWriting } from "../lib/writings";
import { writingMeta } from "../site";
import type { Writing } from "../types";

// Back link points wherever you came from; direct loads fall back to the list.
const BACK_HOME = { to: "/", label: "← Back" };
const BACK_TO_LIST = { to: "/writings", label: "← All writings" };

function Article({ post }: { post: Writing }) {
  return (
    <article className="animate-section">
      <section style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <PageTitle style={{ fontSize: "1.35rem", lineHeight: 1.3 }}>{post.title}</PageTitle>
        <span className="writing-date">{formatFull(post.date)}</span>
      </section>
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}

function NotFound() {
  return (
    <Section gap="1rem">
      <PageTitle>Not found</PageTitle>
      <p style={{ color: "var(--body-color)" }}>
        This piece doesn&apos;t exist (yet). Head{" "}
        <Link to="/writings" className="header-link">
          back to writings
        </Link>
        .
      </p>
    </Section>
  );
}

export default function WritingPost() {
  const { slug } = useParams();
  const { state } = useLocation() as { state: { from?: string } | null };
  const post = getWriting(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  usePageMeta(`/writings/${slug}`, post && writingMeta(post));

  return (
    <SubPage back={state?.from === "home" ? BACK_HOME : BACK_TO_LIST}>
      {post ? <Article post={post} /> : <NotFound />}
    </SubPage>
  );
}
