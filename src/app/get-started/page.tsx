import { EnquiryPage } from "@/components/EnquiryPage";
export const metadata = { title: "Get Started" };
export default async function GetStarted({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  return <EnquiryPage initial={(await searchParams).product} />;
}
