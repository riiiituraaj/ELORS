import { Action, Label } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="wrap section missing">
      <Label>404</Label>
      <h1>Page unavailable.</h1>
      <Action href="/">Back to ELORS</Action>
    </section>
  );
}
