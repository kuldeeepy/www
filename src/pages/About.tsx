import OffDuty from "../components/OffDuty";
import PageTitle from "../components/PageTitle";
import { Section } from "../components/Section";
import SubPage from "../components/SubPage";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../site";

export default function About() {
  usePageMeta("/about", PAGE_META["/about"]);

  return (
    <SubPage>
      <Section>
        <PageTitle>About Me</PageTitle>
        <OffDuty />
      </Section>
    </SubPage>
  );
}
