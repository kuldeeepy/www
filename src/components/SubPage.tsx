import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import Footer from "./Footer";
import PageShell from "./PageShell";

type Props = {
  children: ReactNode;
  back?: { to: string; label: string };
};

/** Every page but the homepage: a back link on top, the footer below a rule. */
export default function SubPage({ children, back = { to: "/", label: "← Home" } }: Props) {
  return (
    <PageShell>
      <header className="page-back">
        <Link to={back.to} className="header-link">
          {back.label}
        </Link>
      </header>

      {children}

      <div role="separator" className="page-rule" />
      <div className="animate-section">
        <Footer />
      </div>
    </PageShell>
  );
}
