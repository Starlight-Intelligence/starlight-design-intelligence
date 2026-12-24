import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The code on a page is read from the file that is running beside it, so the two cannot drift apart. */
export const source = (name: string) => readFileSync(join(process.cwd(), 'app/docs/demos', `${name}.tsx`), 'utf8').replaceAll('../../../kit/', '@/components/orbital/').replaceAll('../../../content/', '@/content/').trimEnd()
