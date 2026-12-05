import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { releasedCourses } from '../../lib/content/catalogue';
import { ogSvg } from '../../lib/og';
import { SITE_DESCRIPTION } from '../../lib/site';

/** Open Graph images, generated at build: one per Course plus a site default. */
export const getStaticPaths = (async () => {
  const courses = await releasedCourses();
  return [
    {
      params: { image: 'default' },
      props: {
        eyebrow: 'Interactive training',
        title: 'Learn by doing',
        summary: SITE_DESCRIPTION,
        tags: [] as string[],
      },
    },
    ...courses.map((course) => ({
      params: { image: course.id },
      props: {
        eyebrow: 'Course',
        title: course.data.title,
        summary: course.data.summary,
        tags: course.data.topicTags,
      },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { eyebrow, title, summary, tags } = props as {
    eyebrow: string;
    title: string;
    summary: string;
    tags: string[];
  };
  const png = await sharp(Buffer.from(ogSvg({ eyebrow, title, summary, tags })))
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
