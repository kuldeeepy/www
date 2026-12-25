import { Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import kimLogo from "../assets/kim-logo.jpg";
import picture from "../assets/kuldeep2.webp";
import CallToAction from "../components/CallToAction";
import CommandPalette from "../components/CommandPalette";
import Contributions from "../components/Contributions";
import Footer from "../components/Footer";
import OffDuty from "../components/OffDuty";
import PageShell from "../components/PageShell";
import ProjectCard from "../components/ProjectCard";
import ScrambleText from "../components/ScrambleText";
import { Section, SectionHeading } from "../components/Section";
import SocialIcon from "../components/SocialIcon";
import Spotify from "../components/Spotify";
import TimeCounter from "../components/TimeCounter";
import WorkRow from "../components/WorkRow";
import { GIT_USER, playground, projects, socialLinks, workHistory } from "../data";
import { formatMonth } from "../lib/dates";
import { lazyCanvas } from "../lib/lazyCanvas";
import { registerWebMcpTools } from "../lib/webmcp";
import { writings } from "../lib/writings";
import { buildTools } from "../tools";

const PlaygroundCanvas = lazyCanvas(() => import("../components/PlaygroundCanvas"));

const MOD_KEY = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl";
const latestWritings = writings.slice(0, 4);

export default function Home() {
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);

  // One list, two consumers: the ⌘K palette below and any agent that supports
  // WebMCP. Registration is a no-op where the API is missing.
  const tools = useMemo(() => buildTools(navigate), [navigate]);

  useEffect(() => {
    void registerWebMcpTools(tools);
  }, [tools]);

  // The shortcut has to live here so the header chip and the key open the
  // same thing. Nobody discovers ⌘K on a stranger's site without a hint.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <PageShell
      className="home-root"
      overlay={
        <CommandPalette
          tools={tools}
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
        />
      }
    >
      {/* avatar and name share one line with the meta links */}
      <header className="site-header">
        <div className="site-header-id">
          <img className="site-header-avatar" src={picture} alt="Kuldeep" draggable={false} />
          <ScrambleText
            as="h1"
            style={{
              fontSize: "1rem",
              fontWeight: 500,
              lineHeight: 1.5,
              color: "var(--body-color-highlighted)",
            }}
          >
            Kuldeep
          </ScrambleText>
        </div>
        <div className="site-header-meta">
          <TimeCounter />
          <button
            type="button"
            className="cmdk-chip"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
            title="Command palette"
          >
            <kbd>{MOD_KEY}</kbd>
            <kbd>K</kbd>
          </button>
        </div>
      </header>

      {/* icons only, sitting right under the profile */}
      <div className="social-row">
        {socialLinks.map(({ label, href, social }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`icon-link social-${social}`}
            aria-label={label}
            title={label}
          >
            <SocialIcon social={social} />
          </a>
        ))}
      </div>

      <Section delay={0.1} gap="1rem">
        {/* Phones only: the Spotify card tucks into the screen edge, centred
            on the bio, rather than the bottom corner. Desktop keeps the
            bottom one, rendered further down. */}
        <div className="intro-wrap">
          <Spotify />
          <p className="intro-bio">
            I&apos;m an engineer, currently building AI agents at{" "}
            <a
              href="https://kim.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="cite-chip"
            >
              Kim.cc
              <img src={kimLogo} alt="" width="12" height="12" />
            </a>
            . Outside work I build small things for myself; a few of them are below.
          </p>
        </div>
        <CallToAction />
      </Section>

      <Section delay={0.15}>
        <SectionHeading>Activity</SectionHeading>
        <Contributions user={GIT_USER} />
      </Section>

      <Section delay={0.2}>
        <SectionHeading>Work Life</SectionHeading>
        <div className="work-list">
          {workHistory.map((job) => (
            <WorkRow key={job.company} job={job} />
          ))}
        </div>
      </Section>

      {latestWritings.length > 0 && (
        <Section delay={0.3}>
          <SectionHeading>Writings</SectionHeading>
          <div style={{ marginTop: "0.25rem", display: "flex", flexDirection: "column" }}>
            {latestWritings.map((w) => (
              <Link
                key={w.slug}
                to={`/writings/${w.slug}`}
                state={{ from: "home" }}
                className="writing-row writing-row--compact"
              >
                <span className="writing-title">{w.title}</span>
                <span className="writing-date">{formatMonth(w.date)}</span>
              </Link>
            ))}
            {writings.length > latestWritings.length && (
              <Link to="/writings" className="writing-view-all">
                view all →
              </Link>
            )}
          </div>
        </Section>
      )}

      <Section delay={0.4}>
        <SectionHeading>Side Projects</SectionHeading>
        <div className="proj-grid">
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </Section>

      <Section delay={0.45}>
        <div className="pg-head">
          <SectionHeading>Playground</SectionHeading>
          <span className="pg-hint">drag them around</span>
        </div>
        {/* The fallback holds the canvas's height so nothing below it jumps. */}
        <Suspense fallback={<div className="pg-scene" />}>
          <PlaygroundCanvas items={playground} />
        </Suspense>
      </Section>

      <Section delay={0.5}>
        <OffDuty />
      </Section>

      <Section delay={0.6}>
        <Footer />
      </Section>

      <div className="spotify-edge">
        <Spotify />
      </div>
    </PageShell>
  );
}
