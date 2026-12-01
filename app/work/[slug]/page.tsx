import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { BackCard } from '../../../components/BackCard';
import { CaseStudyIntro } from '../../../components/CaseStudyIntro';
import { CaseStudyNav } from '../../../components/CaseStudyNav';
import { CaseStudySummary } from '../../../components/CaseStudySummary';
import { Figure } from '../../../components/mdx/Figure';
import { images } from '../../../content/images';
import { site } from '../../../content/site';
import {
  caseStudySlugs,
  parseFrontmatter,
  readCaseStudySource,
  sectionsFromSource,
} from '../../../lib/case-studies';
import { pageMetadata } from '../../../lib/metadata';
import styles from './page.module.css';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return caseStudySlugs().map((slug) => ({ slug }));
}

async function load(slug: string) {
  if (!caseStudySlugs().includes(slug)) notFound();
  const mod = (await import(`@/content/work/${slug}.mdx`)) as {
    default: ComponentType;
    frontmatter: unknown;
  };
  return {
    Content: mod.default,
    frontmatter: parseFrontmatter(mod.frontmatter, slug),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { frontmatter } = await load(slug);
  return pageMetadata({
    title: `${frontmatter.title}${site.caseStudy.titleSuffix}`,
    description: frontmatter.lede,
    path: `/work/${slug}/`,
    type: 'article',
    image: {
      path: `/og/${slug}.png`,
      alt: site.og.caseStudyAlt(frontmatter.title),
    },
  });
}

export default async function CaseStudy({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const { Content, frontmatter } = await load(slug);
  const sections = sectionsFromSource(readCaseStudySource(slug));
  return (
    <>
      <article aria-labelledby="case-study-title" className="container">
        <CaseStudyIntro frontmatter={frontmatter} />
        <Figure
          image={images[frontmatter.figure.image]}
          caption={frontmatter.figure.caption}
        />
        <CaseStudySummary summary={frontmatter.summary} />
        <div className={styles.layout}>
          <CaseStudyNav
            items={sections}
            heading={site.caseStudy.navHeading}
            backToTop={site.caseStudy.backToTop}
          />
          <div className={styles.prose}>
            <Content />
          </div>
        </div>
      </article>
      <div className="container">
        <BackCard />
      </div>
    </>
  );
}
