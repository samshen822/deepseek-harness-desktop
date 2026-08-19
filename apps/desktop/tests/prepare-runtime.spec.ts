import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const scriptPath = fileURLToPath(new URL('../scripts/prepare-runtime.mjs', import.meta.url))

describe('desktop runtime staging', () => {
  it('deploys the built Harness closure without lifecycle scripts', async () => {
    const source = await readFile(scriptPath, 'utf8')

    expect(source).toMatch(/'--legacy', '--prod', '--ignore-scripts'/u)
  })
})
