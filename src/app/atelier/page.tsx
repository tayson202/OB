import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/RevealText";
import { AtelierViewingForm } from "@/components/atelier/AtelierViewingForm";

export const metadata = {
  title: "Brand Story & Atelier",
  description:
    "Architecture Before Cloth — explore KHORA's 3D-first tailoring process, material library, and private ateliers.",
};

const PROCESS_STEPS = [
  {
    code: "01",
    label: "Digital Patterning",
    title: "Thin-Grain Seam Geometry",
    description:
      "Every garment starts as a calibrated physical cloth simulation tested against real gravity, tensile stretch, and motion envelopes to 0.8mm tolerance.",
  },
  {
    code: "02",
    label: "Material Physics",
    title: "Measured Drape & Specular Sheen",
    description:
      "Fabric swatches are optically scanned in Osaka and Biella so what rotates in your browser mirrors actual weave sheen and shadow absorption.",
  },
  {
    code: "03",
    label: "Atelier Assembly",
    title: "Hand-Set Titanium Hardware",
    description:
      "Final cuts are executed from a single bolt of cloth with zero physical sampling waste, sealed with Grade-5 brushed titanium clasps.",
  },
];

const MATERIALS = [
  {
    name: "Obsidian Bonded Wool",
    spec: "420 GSM",
    description:
      "Dense double-faced Japanese virgin wool bonded to a breathable weatherproof membrane for architectural rigidity without bulk.",
    origin: "Osaka, Japan",
  },
  {
    name: "Liquid Chrome 3L",
    spec: "210 GSM",
    description:
      "Recycled micro-ripstop nylon laminated with a vacuum-deposited metallic face producing crisp specular highlights.",
    origin: "Milan, Italy",
  },
  {
    name: "Titanium Hardware",
    spec: "Grade-5",
    description:
      "CNC-milled magnetic garment clasps and storm snaps anodized in matte graphite for corrosion-proof longevity.",
    origin: "Paris, France",
  },
];

export default function AtelierPage() {
  return (
    <div className="pt-24 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container space-y-24">
        {/* Hero */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <SectionLabel>Paris · Tokyo · Digital Couture House</SectionLabel>
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-ink leading-[0.95]">
                Architecture
                <br />
                Before Cloth
              </h1>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-ink-muted leading-relaxed">
              Founded at the intersection of brutalist tailoring and real-time
              cloth simulation, KHORA engineers every silhouette as a 1:1 digital
              twin before a single bolt of Japanese wool touches the shear.
            </p>
          </div>

          <div className="relative aspect-[16/8.5] bg-obsidian overflow-hidden border border-sand-dark">
            <Image
              src="/images/gallery-hero.jpg"
              alt="KHORA monumental travertine gallery displaying sculpted matte-black trench coat"
              fill
              priority
              className="object-cover"
            />
          </div>

          <div className="grid grid-cols-3 gap-6 border-y border-sand-dark py-8">
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-ink">1:1</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle mt-1.5">
                Digital-to-Physical Accuracy
              </p>
            </div>
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-ink">0%</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle mt-1.5">
                Pre-Production Sample Waste
              </p>
            </div>
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-ink">050</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle mt-1.5">
                Numbered Pieces per Silhouette
              </p>
            </div>
          </div>
        </section>

        {/* Process Monograph */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal className="lg:col-span-5 space-y-6">
            <SectionLabel index="01">Process Monograph</SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.02]">
              From Simulation
              <br />
              to Shear
            </h2>

            <div className="divide-y divide-sand-dark border-t border-sand-dark pt-2">
              {PROCESS_STEPS.map((step) => (
                <div key={step.code} className="py-5 space-y-1.5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                    {step.code} — {step.label}
                  </p>
                  <h3 className="font-serif text-2xl text-ink">{step.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <div className="relative aspect-[16/10.5] bg-obsidian overflow-hidden border border-sand-dark">
              <Image
                src="/images/atelier-hero.jpg"
                alt="Tailor shears, titanium clasps, and bonded obsidian wool"
                fill
                className="object-cover"
              />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle mt-3 flex justify-between">
              <span>Paris Atelier Table — 420 GSM Bonded Wool</span>
              <span>TOLERANCE: ±0.8MM</span>
            </p>
          </Reveal>
        </section>

        {/* Tactile Specifications */}
        <section className="space-y-10">
          <div className="space-y-3">
            <SectionLabel index="02">Material Library</SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink">
              Tactile Specifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MATERIALS.map((mat, idx) => (
              <Reveal key={mat.name} delay={idx * 0.08}>
                <div className="bg-paper border border-sand-dark p-7 h-full flex flex-col justify-between space-y-8">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 border-b border-sand-dark pb-3">
                      <h3 className="font-serif text-2xl text-ink">
                        {mat.name}
                      </h3>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
                        {mat.spec}
                      </span>
                    </div>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {mat.description}
                    </p>
                  </div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                    Origin: {mat.origin}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Private Viewing Booking */}
        <section
          id="viewing"
          className="scroll-mt-24 bg-paper border border-sand-dark p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
        >
          <div className="lg:col-span-5 space-y-4">
            <SectionLabel index="03">Private Clienteling</SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.02]">
              Book an Atelier Viewing
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Experience the AW26 collection in person alongside our 3D pattern
              specialists in Paris, Tokyo, New York, Milan, or London.
            </p>
          </div>

          <div className="lg:col-span-7">
            <AtelierViewingForm />
          </div>
        </section>
      </div>
    </div>
  );
}
