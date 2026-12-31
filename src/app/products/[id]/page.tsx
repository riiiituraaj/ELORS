import { notFound } from "next/navigation";
import { productIds, products, type ProductId } from "@/data/products";
import { Action, Artwork, count, Label } from "@/components/ui";
import { Closing, HomeReveal } from "@/components/Story";
import { Assembly } from "@/components/assembly/Assembly";
import { Demonstration } from "@/components/Demonstration";

type Props = { params: Promise<{ id: ProductId }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return productIds.map((id) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const p = products[(await params).id];
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  if (!productIds.includes(id)) notFound();
  const product = products[id];
  return (
    <>
      {id === "home" ? (
        <>
          <HomeReveal dedicated />
          <Assembly />
        </>
      ) : (
        <section className="product-hero wrap split">
          <div className="product-copy">
            <Label>Planned product</Label>
            <h1>
              ELORS <em>{product.name.slice(6)}</em>
            </h1>
            <p>{product.description}</p>
            <div className="row">
              <Action href={"/get-started?product=" + id}>Early access</Action>
              <Action glass arrow={false} href="#experience">
                Try the demo
              </Action>
            </div>
          </div>
          <Artwork id={id} eager />
        </section>
      )}
      <section className="features section">
        <div className="wrap">
          <div data-reveal>
            <Label>The product vision</Label>
            <h2>{product.title}</h2>
            {id === "home" && <p>{product.description}</p>}
          </div>
          <div className="feature-list" data-reveal>
            {product.features.map(([title, text], index) => (
              <div data-line key={title}>
                <span className="micro">{count(index + 1)}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Demonstration product={id} />
      {id === "home" && (
        <section className="prototype section">
          <div className="wrap split">
            <div data-reveal>
              <Label>Engineering notes</Label>
              <h2>
                A closer look at <em>the prototype.</em>
              </h2>
            </div>
            <dl data-reveal>
              <dt>Proposed envelope</dt>
              <dd>150 mm wide × 110 mm high × 68 mm deep. All dimensions are preliminary.</dd>
              <dt>Construction</dt>
              <dd>
                Separate FDM-printed sections in PLA+ or PETG, a removable grille, a vented service cover
                and screw fasteners.
              </dd>
              <dt>Electronics</dt>
              <dd>
                Proposed ESP32-S3, Wi-Fi, microphone, amplifier, small speaker and USB-C power. The 3.5-inch
                display, board fit, mounting points and clearances still need verification.
              </dd>
              <dt>Price target</dt>
              <dd>
                We’re designing for a retail ceiling of ₹3,000. Price and availability are unconfirmed.
              </dd>
            </dl>
          </div>
        </section>
      )}
      <Closing product={id} />
    </>
  );
}
