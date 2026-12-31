import { notFound } from "next/navigation";
import { chapters } from "@/data/chapters";
import { products } from "@/data/products";
import { Action, Artwork, Label } from "@/components/ui";
import { EnquiryPage } from "@/components/EnquiryPage";

type Props = { params: Promise<{ section: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return chapters.map((c) => ({ section: c.section.toLowerCase(), slug: c.slug }));
}
async function find(params: Props["params"]) {
  const { section, slug } = await params;
  const c = chapters.find((item) => item.slug === slug && item.section.toLowerCase() === section);
  if (!c) notFound();
  return c;
}
export async function generateMetadata({ params }: Props) {
  const c = await find(params);
  return { title: c.name, description: c.lead };
}

export default async function ChapterPage({ params }: Props) {
  const chapter = await find(params);
  const { name, lead, section, product, slug } = chapter;
  if (slug === "contact") return <EnquiryPage contact />;
  return (
    <article className="chapter">
      <div className="wrap split">
        <div>
          <Label>
            {section}
            {section === "Research"
              ? " · Editorial"
              : section === "Solutions"
                ? " · Planned experience"
                : ""}
          </Label>
          <h1>{name}</h1>
          <p>{lead}</p>
        </div>
        <Artwork id={product} eager />
      </div>
      <section className="section">
        <div className="wrap split" data-reveal>
          <h2>{chapter.title}</h2>
          <div>
            <p>{chapter.body}</p>
            {chapter.extra && <p>{chapter.extra}</p>}
            <Action href={slug === "careers" ? "/company/about" : "/products/" + product}>
              {slug === "careers" ? "About ELORS" : "Explore " + products[product].name}
            </Action>
          </div>
        </div>
      </section>
    </article>
  );
}
