import { CaseStudy, caseStudyMetadata } from "@/components/projects/CaseStudy";

export const metadata = caseStudyMetadata("shoppilot");

export default function Page() {
  return <CaseStudy slug="shoppilot" />;
}
