import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { lessonsOf, releasedCourses } from '../../../../lib/content/catalogue';
import { ogSvg } from '../../../../lib/og';

/** One Open Graph image per Lesson, so a shared Lesson link previews with its own title. */
export const getStaticPaths = (async () => {
  const paths = [];
  for (const course of await releasedCourses()) {
    const lessons = await lessonsOf(course);
    for (const [i, lesson] of lessons.entries()) {
      paths.push({
        params: { course: course.id, lesson: lesson.id.split('/')[1] ?? '' },
        props: {
          eyebrow: `${course.data.title} · Lesson ${i + 1}`,
          title: lesson.data.title,
          summary: lesson.data.description,
          tags: [`${lesson.data.estimatedMinutes} min`, ...course.data.topicTags.slice(0, 2)],
        },
      });
    }
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await sharp(Buffer.from(ogSvg(props as Parameters<typeof ogSvg>[0])))
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
