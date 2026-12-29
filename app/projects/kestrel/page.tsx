import { CaseStudy, caseStudyMetadata } from "@/components/projects/CaseStudy";

export const metadata = caseStudyMetadata("kestrel");

export default function Page() {
  return <CaseStudy slug="kestrel" />;
}
