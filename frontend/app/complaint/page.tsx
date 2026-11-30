import { PageHeading } from "@/components/PageHeading";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import type { ComplaintCategory } from "@/services/api";

const categories: ComplaintCategory[] = ["garbage", "pothole", "streetlight", "water_leakage", "other"];

export default async function ComplaintPage({ searchParams }: {
  searchParams: Promise<{ category?: string }>;
}) {
  const requestedCategory = (await searchParams).category;
  const initialCategory = categories.includes(requestedCategory as ComplaintCategory)
    ? requestedCategory as ComplaintCategory
    : "garbage";
  return <div className="mx-auto max-w-6xl">
    <PageHeading eyebrow="Civic services" title="Register a complaint" description="Tell us what happened and where. Review the details and explicitly confirm before anything is saved." />
    <VoiceAssistant dedicated initialCategory={initialCategory} />
  </div>;
}
