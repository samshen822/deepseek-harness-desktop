import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const configPath = fileURLToPath(new URL('../electron-builder.yml', import.meta.url))

describe('Electron Builder configuration', () => {
  it('selects the imported macOS signing identity from the build keychain', async () => {
    const config = await readFile(configPath, 'utf8')
    const mac = config.slice(config.indexOf('mac:'), config.indexOf('win:'))

    expect(mac).not.toMatch(/^\s*identity:/mu)
  })
})
