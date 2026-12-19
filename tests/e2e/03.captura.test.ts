// @contexto agents/specs/foundation/10-plataforma.md
/**
 * The CAPTURE WINDOW (captura.html): it is a loose page of the app (it does not enter the build) and its controls
 * are the kit's (iswc-select, iswc-option, iswc-button), not handmade HTML. It asserts what whoever opens it sees:
 * the kit's controls are defined and painted, no handmade control is left in the DOM, and the kit arrives from the
 * CDN pinned to the SAME SHA the app uses.
 *
 * It does NOT use the gate's harness (scripts/gate/e2e/harness.ts) on purpose: that folder is being moved to
 * agents/scripts/, and this test must not break with that move. It opens its own browser with the same package and
 * reads the same environment (E2E_BASE_URL, E2E_BROWSER).
 */
import { localBrowser, Stagehand } from '@browserbasehq/stagehand';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '@iswc/pruebas';

type Page = { goto(url: string, o?: { waitUntil?: string }): Promise<unknown>; evaluate<T, A>(fn: (a: A) => T, arg: A): Promise<Awaited<T>> };

let browser: Awaited<ReturnType<typeof localBrowser.launch>>;
let stagehand: Awaited<ReturnType<typeof Stagehand.create>>;
let page: Page;

/** The browser of the node (the same list the harness looks at). */
function browserPath(): string | undefined {
  const asked = Deno.env.get('E2E_BROWSER');
  if (asked) return asked;
  const paths = ['/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const path of paths) {
    try {
      if (Deno.statSync(path).isFile) return path;
    } catch {
      // this browser is not here: the next one
    }
  }
  return undefined;
}

/** The kit's SHA the app declares (the only source: src/js/iswc.ts). */
function appPin(): string {
  const text = readFileSync(join(Deno.cwd(), 'src', 'js', 'iswc.ts'), 'utf8');
  return text.match(/is-webcomponents@([0-9a-f]{40})/)?.[1] ?? '';
}

export default definirPruebas([
  {
    nombre: 'capture the window controls are the kit ones (no handmade HTML)',
    categoria: 'what',
    async correr({ expect }) {
      await page.evaluate(async () => {
        await Promise.all([customElements.whenDefined('iswc-select'), customElements.whenDefined('iswc-option'), customElements.whenDefined('iswc-button')]);
      }, null);
      const r = await page.evaluate(() => {
        const sel = document.querySelector('iswc-select');
        const bot = document.querySelector('iswc-button');
        return {
          handmade: document.querySelectorAll('select,button,input,table').length,
          label: sel?.getAttribute('label') ?? '',
          combo: !!sel?.shadowRoot?.querySelector('[role="combobox"]'),
          button: !!bot?.shadowRoot?.querySelector('button'),
          text: bot?.textContent?.trim() ?? '',
        };
      }, null);
      expect('no handmade control in the DOM', r.handmade === 0, String(r.handmade));
      expect('the kit select with its label', r.label === '¿De quién es este puesto?', r.label);
      expect('the kit dropdown (combobox)', r.combo);
      expect('the kit button with its text', r.button && r.text === 'Guardar el puesto', `${r.button} ${r.text}`);
    },
  },
  {
    nombre: 'capture the window kit comes from the CDN pinned to the app SHA',
    categoria: 'what',
    async correr({ expect }) {
      const pin = appPin();
      expect('the app declares a 40 hex SHA', /^[0-9a-f]{40}$/.test(pin), pin);
      const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name), null);
      const kitResources = resources.filter((n) => n.includes('is-webcomponents@'));
      expect('the kit loader is asked to the CDN', kitResources.length > 0, String(kitResources.length));
      expect('the loader comes with the app SHA', resources.some((n) => n.includes(`is-webcomponents@${pin}/dist/cdn/core/loader.min.mjs`)), '');
      expect('the kit base comes with the app SHA', resources.some((n) => n.includes(`is-webcomponents@${pin}/dist/cdn/is-base.min.css`)), '');
      expect('no mutable kit ref (@main)', !resources.some((n) => n.includes('is-webcomponents@main')), '');
    },
  },
], {
  antes: async () => {
    browser = await localBrowser.launch({ headless: true, executablePath: browserPath() });
    stagehand = await Stagehand.create({ browser } as Parameters<typeof Stagehand.create>[0]);
    const [laPagina] = (await browser.context.pages()) as unknown as Page[];
    if (!laPagina) throw new Error('capture: the browser did not open a page');
    page = laPagina;
    const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
    await page.goto(new URL('captura.html', base).href, { waitUntil: 'domcontentloaded' });
  },
  despues: async () => {
    await stagehand?.close?.().catch(() => {});
    await browser?.close().catch(() => {});
  },
});
