import type { Metadata } from "next";
import Image from "next/image";
import { CallToAction, PageHero, SectionHeading } from "../components";
import { portfolioPipeline, workSamples } from "../data";

export const metadata: Metadata = {
  title: "Representative Work",
  description:
    "Explore financial planning, financial reporting, production intelligence, sales analytics and data modelling by DataPillars.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Representative work"
        title="Practical artifacts, built around real operating needs."
        description="See how finance teams compare forecasts with results and how production teams track output, downtime and quality."
        aside="The financial and production previews use sample data to protect client confidentiality."
      />

      <section className="section work-gallery-section">
        <div className="container work-gallery">
          {workSamples.map((sample) => (
            <article className="work-card" key={sample.title}>
              <div className="work-card-image">
                <Image
                  src={sample.image}
                  alt={sample.alt}
                  unoptimized
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={675}
                  sizes="(max-width: 820px) 100vw, 58vw"
                />
              </div>
              <div className="work-card-content">
                <p className="eyebrow">{sample.category}</p>
                <h2>{sample.title}</h2>
                <p>{sample.description}</p>
                {sample.privacyNote ? (
                  <p className="privacy-note">{sample.privacyNote}</p>
                ) : null}
                <div className="focus-list">
                  {sample.focus.map((focus) => <span key={focus}>{focus}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section library-section">
        <div className="container">
          <SectionHeading
            eyebrow="A growing capability library"
            title="Structured to expand as more work is approved for publication."
            description="The portfolio is generated from a reusable content catalogue, so approved portals, applications, tools, reports and governance artefacts can be added without redesigning the page."
          />
          <div className="upcoming-grid">
            {portfolioPipeline.map((item, index) => (
              <article key={item.title}>
                <span>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <small>Examples in preparation</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CallToAction
        eyebrow="See the relevant proof"
        title="Tell us the business problem—not the technology you think you need."
        text="We can share the most relevant approved artifacts in the context of a focused conversation."
      />
    </>
  );
}
