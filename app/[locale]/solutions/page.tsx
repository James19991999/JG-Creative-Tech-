import type { Metadata } from "next";
import { localeAlternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Button } from "@/components/ui/Button";
import Image from "next/image";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "solutions" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: localeAlternates(locale, "/solutions"),
  };
}

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "solutions" });

  const processSteps = [
    { number: "01", title: t("step1Title"), description: t("step1Desc") },
    { number: "02", title: t("step2Title"), description: t("step2Desc") },
    { number: "03", title: t("step3Title"), description: t("step3Desc") },
    { number: "04", title: t("step4Title"), description: t("step4Desc") },
  ];

  return (
    <>
      <SiteHeader activeHref="/solutions" />

      <main id="main-content" className="pt-24 pb-24 md:pb-24 pb-28">
        {/* Hero Section */}
        <section className="relative px-6 py-20 overflow-hidden bg-primary">
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container mb-6">
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {t("heroKicker")}
              </span>
            </div>
            <h1 className="font-headline text-5xl md:text-7xl text-white italic tracking-tight leading-tight mb-8">
              {t("heroTitle")}
            </h1>
            <p className="text-primary-fixed-dim text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light">
              {t("heroSubtitle")}
            </p>
          </div>
        </section>

        {/* Solutions Grid (Bento Style) */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <div className="mb-16">
            <div className="w-12 h-1 bg-on-tertiary-container mb-4" />
            <h2 className="font-headline text-4xl text-ink">
              {t("gridTitle")}
            </h2>
            <p className="text-on-surface-variant mt-2 max-w-md">
              {t("gridSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Web Development */}
            <div className="md:col-span-8 bg-surface-container-lowest p-8 rounded-xl relative overflow-hidden whisper-shadow-lg">
              <div className="flex flex-col h-full">
                <span className="material-symbols-outlined text-secondary text-4xl mb-6" aria-hidden="true">
                  terminal
                </span>
                <h3 className="font-headline text-3xl text-ink mb-4">
                  {t("webDevTitle")}
                </h3>
                <p className="text-on-surface-variant leading-relaxed max-w-lg mb-8">
                  {t("webDevDesc")}
                </p>
                <div className="relative mb-8 h-72 w-full rounded-lg overflow-hidden ghost-border">
                  <Image
                src="/images/photos/laptop-desk-wide.webp"
                alt="Laptop on a clean desk with a phone and books, ready for a web build"
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
                </div>
                <div className="mt-auto">
                  <ul className="flex flex-wrap gap-3 text-xs font-bold uppercase tracking-tighter text-on-surface-variant mb-6">
                    <li className="bg-surface-container px-3 py-1 rounded">Next.js</li>
                    <li className="bg-surface-container px-3 py-1 rounded">Microservices</li>
                    <li className="bg-surface-container px-3 py-1 rounded">API Integration</li>
                  </ul>
                  <Link
                    href="/digital-architecture"
                    className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:text-ink transition-colors"
                  >
                    {t("exploreArchitecture")}
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            {/* Editorial Design */}
            <div className="md:col-span-4 bg-primary-container p-8 rounded-xl text-white shadow-xl flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-secondary-fixed text-4xl mb-6" aria-hidden="true">
                  auto_stories
                </span>
                <h3 className="font-headline text-3xl mb-4 italic">
                  {t("editorialTitle")}
                </h3>
                <p className="text-primary-fixed-dim leading-relaxed mb-4">
                  {t("editorialDesc")}
                </p>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1 text-sm font-bold text-secondary-fixed hover:text-white transition-colors"
                >
                  {t("seeDesignWork")}
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
              <div className="relative mt-8 h-44 w-full rounded-lg overflow-hidden ring-1 ring-white/20">
                <Image
                src="/images/art/brand-16x10.webp"
                alt="Illustration of a brand system: colour swatches, a type specimen and layout guides"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              </div>
            </div>
            {/* Growth Marketing */}
            <div className="md:col-span-4 bg-surface-container-low p-8 rounded-xl ghost-border">
              <span className="material-symbols-outlined text-accent text-4xl mb-6" aria-hidden="true">
                query_stats
              </span>
              <h3 className="font-headline text-3xl text-ink mb-4">
                {t("growthTitle")}
              </h3>
              <p className="text-on-surface-variant leading-relaxed mb-4">
                {t("growthDesc")}
              </p>
              <Link
                href="/digital-strategy"
                className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:text-ink transition-colors"
              >
                {t("viewStrategyFramework")}
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
            {/* Digital Coaching */}
            <div className="md:col-span-8 bg-surface-container-highest p-8 rounded-xl relative overflow-hidden flex flex-col md:flex-row gap-8 items-center whisper-shadow-lg">
              <div className="flex-1">
                <span className="material-symbols-outlined text-secondary text-4xl mb-6" aria-hidden="true">
                  psychology
                </span>
                <h3 className="font-headline text-3xl text-ink mb-4">
                  {t("coachingTitle")}
                </h3>
                <p className="text-on-surface-variant leading-relaxed mb-4">
                  {t("coachingDesc")}
                </p>
                <Link
                  href="/innovation-lab"
                  className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:text-ink transition-colors"
                >
                  {t("visitInnovationLab")}
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
              <div className="relative flex-1 w-full h-48 md:h-full min-h-[12rem] rounded-xl overflow-hidden shadow-sm">
                <Image
                src="/images/art/path-16x10.webp"
                alt="Illustration of a stepped route up to a goal flag, representing a team growing its skills"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
              </div>
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section className="bg-surface-container py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-headline text-4xl text-ink italic">
                {t("processTitle")}
              </h2>
              <p className="text-on-surface-variant mt-2">
                {t("processSubtitle")}
              </p>
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-1/2 left-0 w-full h-px bg-outline-variant/30 -translate-y-1/2"
              />
              <ol className="grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
                {processSteps.map((step) => (
                  <li key={step.number}>
                    <div className="bg-surface-container-lowest w-12 h-12 rounded-full flex items-center justify-center shadow-md mb-6">
                      <span className="text-ink font-bold">{step.number}</span>
                    </div>
                    <h3 className="font-headline text-2xl text-ink mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-16 max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-2xl whisper-shadow ghost-border aspect-[16/9]">
              <Image
                src="/images/art/devices-16x9.webp"
                alt="The JG Creative Tech website on a phone, a laptop and a tablet"
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </div>
        </section>

        <section className="py-24 px-6 text-center bg-surface-container-lowest">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-headline text-5xl text-ink leading-tight mb-8">
              {t("ctaTitle")}
            </h2>
            <p className="text-on-surface-variant mb-10 text-lg">
              {t("ctaBody")}
            </p>
            <Button href="/schedule-consultation" size="lg">
              {t("ctaButton")}
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </>
  );
}
