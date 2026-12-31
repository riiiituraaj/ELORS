import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { sections, directory } from "@/data/chapters";
import { Brand } from "./ui";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-main">
          <Link href="/" aria-label="ELORS homepage">
            <Brand />
          </Link>
          {sections.map((group) => (
            <div key={group}>
              <h3>{group}</h3>
              {directory
                .filter((item) => item.group === group)
                .map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.name}
                  </Link>
                ))}
            </div>
          ))}
        </div>
        <div className="foot-line">
          <span>© ELORS</span>
          <Link href="/privacy">Site privacy</Link>
          <a href="#top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
