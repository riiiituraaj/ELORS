import { productIds } from "./products";

export type Submission = {
  kind: "contact" | "access";
  email: string;
  product: string;
  message: string;
  consent: boolean;
};
export function validate(input: Submission) {
  if (input.kind !== "access" && input.kind !== "contact") return "Choose contact or early access.";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(input.email) || input.email.length > 254)
    return "Enter an email address like name@example.com.";
  if (input.kind === "access" && !(["all", ...productIds] as string[]).includes(input.product))
    return "Choose a product or the entire ecosystem.";
  if (input.kind === "contact" && (input.message.trim().length < 10 || input.message.length > 2000))
    return "Write a message between 10 and 2,000 characters.";
  if (!input.consent) return "Please confirm how your information will be used.";
  return "";
}
