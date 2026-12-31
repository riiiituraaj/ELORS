import { Hero } from "@/components/Hero";
import { Introduction, Trust, HomeReveal, Closing } from "@/components/Story";
import { Intelligence } from "@/components/Intelligence";
import { Ecosystem } from "@/components/Ecosystem";
import { Demonstration } from "@/components/Demonstration";
import { Assembly } from "@/components/assembly/Assembly";

export default function Page() {
  return (
    <>
      <Hero />
      <Introduction />
      <Intelligence />
      <Ecosystem />
      <Demonstration />
      <Trust />
      <HomeReveal />
      <Assembly />
      <Closing />
    </>
  );
}
