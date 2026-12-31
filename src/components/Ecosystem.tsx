"use client";

import { useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { productIds, products, productStatus, type ProductId } from "@/data/products";
import { Artwork, count, Label } from "./ui";
import Link from "next/link";

export function Ecosystem() {
  const [active, select] = useState<ProductId>("one");
  return (
    <section className="ecosystem section" id="ecosystem">
      <div className="wrap">
        <div data-reveal>
          <div data-line>
            <Label>The ecosystem</Label>
          </div>
          <h2 data-line>
            One Intelligence.
            <br />
            <em>Many Possibilities.</em>
          </h2>
        </div>
        <div className="collection">
          <div className="collection-art" data-reveal>
            <Artwork id={active} key={active} />
            <span className="micro">
              {products[active].name} &nbsp; / &nbsp; {productStatus(active)}
            </span>
          </div>
          <div className="collection-list" data-reveal>
            {productIds.map((id, i) => (
              <div key={id} className={id === active ? "selected" : ""}>
                <button
                  onClick={() => select(id)}
                  aria-expanded={active === id}
                  aria-disabled={active === id}
                  aria-controls={"about-" + id}
                >
                  <span className="micro">{count(i + 1)}</span>
                  {products[id].name}
                  <Plus size={23} />
                </button>
                <div hidden={id !== active} id={"about-" + id} className="about-product">
                  <p>{products[id].description}</p>
                  <Link href={"/products/" + id}>
                    Explore {products[id].name}
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
