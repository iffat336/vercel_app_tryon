import { footerColumns } from "@/data/catalog";
import { NewsletterForm } from "@/components/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/6 bg-[#0b0b0b]">
      <div className="editorial-shell grid gap-12 py-14 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <div className="font-display text-2xl font-black uppercase tracking-[-0.08em]">Kinetic</div>
          <p className="max-w-sm text-sm leading-7 text-white/33">
            Defining the intersection of avant-garde design and peak human performance.
          </p>
        </div>
        {footerColumns.map((column) => (
          <div className="space-y-4" key={column.title}>
            <div className="editorial-kicker text-white/45">{column.title}</div>
            <div className="space-y-3">
              {column.links.map((link) => (
                <div className="text-sm text-white/42" key={link}>
                  {link}
                </div>
              ))}
            </div>
          </div>
        ))}
        <NewsletterForm />
      </div>
      <div className="editorial-shell flex flex-col gap-4 border-t border-white/6 py-5 text-[11px] uppercase tracking-[0.18em] text-white/22 md:flex-row md:items-center md:justify-between">
        <span>© 2026 Kinetic Editorial. All rights reserved.</span>
        <span>Instagram × Threads</span>
      </div>
    </footer>
  );
}
