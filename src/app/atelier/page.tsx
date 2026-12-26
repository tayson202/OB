import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/RevealText";
import { AtelierViewingForm } from "@/components/atelier/AtelierViewingForm";

export const metadata = {
  title: "Brand Story & Atelier",
  description:
    "Architecture Before Cloth — explore KHORA's 3D-first tailoring process inside the Horizon Cathedral.",
};

const PROCESS_STEPS = [
  {
    code: "01",
    label: "Digital Patterning",
    title: "Thin-Grain Seam Geometry",
    description:
      "Every garment starts as a calibrated physical cloth simulation tested against gravity, tensile stretch, and motion envelopes to 0.8mm tolerance.",
  },
  {
    code: "02",
    label: "Material Physics",
    title: "Measured Drape & Specular Sheen",
    description:
      "Fabric swatches are optically scanned in Osaka and Biella so what rotates in the WebGL world mirrors real weave sheen and shadow absorption.",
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
    <div className="pt-28 pb-24 min-h-screen text-alabaster">
      <div className="khora-container space-y-24">
        {/* Hero */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <SectionLabel tone="dark">
                Chamber 05 · Horizon Cathedral
              </SectionLabel>
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-alabaster leading-[0.95]">
                Architecture
                <br />
                Before Cloth
              </h1>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-alabaster/70 leading-relaxed">
              Founded at the intersection of brutalist tailoring and real-time
              cloth simulation, KHORA engineers every silhouette as a 1:1 digital
              twin before a single bolt of Japanese wool touches the shear.
            </p>
          </div>

          <div className="khora-glass grid grid-cols-3 gap-6 p-8">
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-alabaster">1:1</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 mt-1.5">
                Digital-to-Physical
              </p>
            </div>
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-alabaster">0%</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 mt-1.5">
                Sample Waste
              </p>
            </div>
            <div>
              <p className="font-serif text-4xl sm:text-5xl text-alabaster">050</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 mt-1.5">
                Numbered Runs
              </p>
            </div>
          </div>
        </section>

        {/* Process Monograph */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-5 khora-glass-strong p-8 sm:p-10 space-y-5">
            <SectionLabel index="01" tone="dark">
              Process Monograph
            </SectionLabel>
            <h2 className="font-serif text-4xl text-alabaster leading-[1.02]">
              From Simulation to Shear
            </h2>

            <div className="divide-y divide-alabaster/12 pt-2">
              {PROCESS_STEPS.map((step) => (
                <div key={step.code} className="py-4 space-y-1.5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                    {step.code} — {step.label}
                  </p>
                  <h3 className="font-serif text-2xl text-alabaster">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-alabaster/68 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7 space-y-3">
            <div className="relative aspect-[16/10] bg-obsidian overflow-hidden border border-alabaster/15">
              <Image
                src="/images/atelier-hero.jpg"
                alt="Tailor shears, titanium clasps, and bonded obsidian wool"
                fill
                className="object-cover"
              />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 flex justify-between">
              <span>Paris Atelier Table — 420 GSM Bonded Wool</span>
              <span>TOLERANCE: ±0.8MM</span>
            </p>
          </Reveal>
        </section>

        {/* Tactile Specifications */}
        <section className="space-y-8">
          <div className="space-y-3">
            <SectionLabel index="02" tone="dark">
              Material Library
            </SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-alabaster">
              Tactile Specifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MATERIALS.map((mat, idx) => (
              <Reveal key={mat.name} delay={idx * 0.08}>
                <div className="khora-glass p-7 h-full flex flex-col justify-between space-y-8">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 border-b border-alabaster/12 pb-3">
                      <h3 className="font-serif text-2xl text-alabaster">
                        {mat.name}
                      </h3>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
                        {mat.spec}
                      </span>
                    </div>
                    <p className="text-sm text-alabaster/70 leading-relaxed">
                      {mat.description}
                    </p>
                  </div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/45">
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
          className="scroll-mt-24 khora-glass-strong p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
        >
          <div className="lg:col-span-5 space-y-4">
            <SectionLabel index="03" tone="dark">
              Private Clienteling
            </SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-alabaster leading-[1.02]">
              Book an Atelier Viewing
            </h2>
            <p className="text-sm text-alabaster/70 leading-relaxed">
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
