import { Label } from "@/components/ui";
import { ClearPreviews } from "./ClearPreviews";

export const metadata = { title: "Site privacy" };
export default function Privacy() {
  return (
    <article className="wrap site-privacy">
      <Label>Using this website</Label>
      <h1>Site privacy</h1>
      <h2>On this device</h2>
      <p>
        The site remembers that you’ve seen the opening animation in this browser. Search and product demos
        run here in the page. The demos use sample data and have no connection to your calendar, devices or
        accounts.
      </p>
      <h2>Forms</h2>
      <p>
        When a form says “Local preview”, saving writes the email address, consent choice and product
        interest or message to this browser’s local storage. A new preview replaces the previous one of that
        type. Previews stay here until removed. Anyone with access to this browser profile could read them.
      </p>
      <ClearPreviews />
      <p>
        When delivery is enabled, the form sends those details and a timestamp to the configured request
        service for product updates or a response. Please leave payment details and sensitive personal
        information out of messages.
      </p>
      <h2>Site operation</h2>
      <p>
        The hosting provider processes requests to deliver the pages and assets. Clearing this site’s
        browser data removes both local previews and the intro preference.
      </p>
    </article>
  );
}
