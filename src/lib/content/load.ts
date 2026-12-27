import { sceneManifest } from '../../scenes/manifest';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, basename, extname, sep } from 'node:path';
import { parseMdx, parseYamlFile } from './parse';
import type { ContentError, ContentInput, LessonDataFile, LessonSourceFile, ModelFile, SourceFile } from './validate';

/** Folders searched for GLB models. */
const MODEL_DIRS = ['public', 'src'];

/** Every `.glb` file under `dir`, recursively. */
async function findModels(root: string, dir: string): Promise<ModelFile[]> {
  let entries;
  try {
    entries = await readdir(join(root, dir), { withFileTypes: true, recursive: true });
  } catch {
    return [];
  }
  const files = entries.filter((e) => e.isFile() && extname(e.name).toLowerCase() === '.glb');
  return Promise.all(
    files.map(async (e) => {
      const path = join(e.parentPath, e.name);
      return { file: relative(root, path), bytes: (await stat(path)).size };
    }),
  );
}

/** Every video thumbnail, as its path on the site, e.g. `/videos/git/branches.jpg`. */
async function findThumbnails(root: string): Promise<string[]> {
  const dir = join(root, 'public', 'videos');
  try {
    const entries = await readdir(dir, { withFileTypes: true, recursive: true });
    return entries
      .filter((e) => e.isFile() && extname(e.name) === '.jpg')
      .map((e) => `/videos/${relative(dir, join(e.parentPath, e.name)).split(sep).join('/')}`);
  } catch {
    return [];
  }
}

/** Reads every content file from disk, ready for `validateContent`. */
export async function loadContent(root: string): Promise<ContentInput> {
  const contentDir = join(root, 'src', 'content');
  const rel = (path: string) => relative(root, path);

  async function listFiles(dir: string, ext: string[]): Promise<string[]> {
    try {
      const entries = await readdir(dir, { withFileTypes: true });
      return entries
        .filter((e) => e.isFile() && ext.includes(extname(e.name)) && !e.name.startsWith('_'))
        .map((e) => join(dir, e.name))
        .sort();
    } catch {
      return [];
    }
  }

  async function listDirs(dir: string): Promise<string[]> {
    try {
      const entries = await readdir(dir, { withFileTypes: true });
      return entries
        .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
        .map((e) => e.name)
        .sort();
    } catch {
      return [];
    }
  }

  const parseErrors: ContentError[] = [];

  async function yamlFiles(dir: string): Promise<SourceFile[]> {
    const files = await listFiles(dir, ['.yaml', '.yml']);
    const parsed = await Promise.all(
      files.map(async (path) => {
        try {
          return {
            file: rel(path),
            id: basename(path, extname(path)),
            data: parseYamlFile(await readFile(path, 'utf8')),
          };
        } catch (error) {
          // A broken file is reported like any other rule, instead of stopping the whole check.
          const message = error instanceof Error ? error.message.split('\n')[0]! : String(error);
          parseErrors.push({ file: rel(path), rule: 'yaml', message: `not valid YAML: ${message}` });
          return undefined;
        }
      }),
    );
    return parsed.filter((f) => f !== undefined);
  }

  async function mdxFile(path: string, course: string): Promise<LessonSourceFile | undefined> {
    try {
      const { frontmatter, tree } = parseMdx(await readFile(path, 'utf8'));
      return { file: rel(path), id: basename(path, '.mdx'), course, data: frontmatter, tree };
    } catch (error) {
      const message = error instanceof Error ? error.message.split('\n')[0]! : String(error);
      parseErrors.push({ file: rel(path), rule: 'mdx', message: `not valid MDX: ${message}` });
      return undefined;
    }
  }

  const lessons: LessonSourceFile[] = [];
  for (const course of await listDirs(join(contentDir, 'lessons'))) {
    for (const path of await listFiles(join(contentDir, 'lessons', course), ['.mdx'])) {
      const lesson = await mdxFile(path, course);
      if (lesson) lessons.push(lesson);
    }
  }

  const cheatsheets: ContentInput['cheatsheets'] = [];
  for (const course of await listDirs(join(contentDir, 'cheatsheets'))) {
    for (const path of await listFiles(join(contentDir, 'cheatsheets', course), ['.mdx'])) {
      const sheet = await mdxFile(path, course);
      if (sheet) cheatsheets.push(sheet);
    }
  }

  /** YAML files that belong to one Lesson each: `<folder>/<course>/<lesson>.yaml`. */
  async function lessonDataFiles(folder: string): Promise<LessonDataFile[]> {
    const files: LessonDataFile[] = [];
    for (const course of await listDirs(join(contentDir, folder))) {
      for (const file of await yamlFiles(join(contentDir, folder, course))) files.push({ ...file, course });
    }
    return files;
  }

  return {
    subjects: await yamlFiles(join(contentDir, 'subjects')),
    courses: await yamlFiles(join(contentDir, 'courses')),
    lessons,
    cheatsheets,
    questionPools: await lessonDataFiles('questions'),
    challenges: await lessonDataFiles('challenges'),
    labs: await lessonDataFiles('labs'),
    videos: await lessonDataFiles('videos'),
    courseVideos: await yamlFiles(join(contentDir, 'videos')),
    clips: Object.keys(sceneManifest),
    thumbnails: await findThumbnails(root),
    models: (await Promise.all(MODEL_DIRS.map((dir) => findModels(root, dir)))).flat(),
    parseErrors,
  };
}
