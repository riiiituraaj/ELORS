import { connection } from "next/server";
import { Label } from "./ui";
import { RequestForm } from "./RequestForm";
import { productIds } from "@/data/products";

export async function EnquiryPage({ contact = false, initial }: { contact?: boolean; initial?: string }) {
  await connection();
  const live = Boolean(process.env.ELORS_REQUEST_WEBHOOK);
  const product = productIds.find((id) => id === initial) || "all";
  return (
    <section className="enquiry wrap split">
      <div>
        <Label>{contact ? "Company · Contact" : "Get started · Early access"}</Label>
        <h1>
          {contact ? (
            <>
              Get in <em>touch.</em>
            </>
          ) : (
            <>
              Follow <em>ELORS.</em>
            </>
          )}
        </h1>
        <p>
          {contact
            ? "What would you like to discuss? Share a question or an idea about the ecosystem. Please leave out sensitive information."
            : "Choose the products you’re interested in. Early access is an expression of interest. Invitations and launch dates are unconfirmed."}
        </p>
      </div>
      <RequestForm key={product} contact={contact} initial={product} live={live} />
    </section>
  );
}
