import { CaseStudy, caseStudyMetadata } from "@/components/projects/CaseStudy";

export const metadata = caseStudyMetadata("connect");

export default function Page() {
  return <CaseStudy slug="connect" />;
}
