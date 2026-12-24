// Assembles the served site into public/ from the editable source:
//   master/  - shared design (stylesheets, scripts, assets/)
//   pages/   - one HTML file per page
// public/ is a generated artifact kept flat so the existing host and the
// deploy's page checks keep working unchanged. Edit master/ and pages/, then
// run `npm run build` and commit the regenerated public/.
import { rm, mkdir, cp } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const pub = new URL('public/', root);

await rm(pub, { recursive: true, force: true });
await mkdir(pub, { recursive: true });
await cp(new URL('master/', root), pub, { recursive: true });
await cp(new URL('pages/', root), pub, { recursive: true });

console.log('Built public/ from master/ + pages/');
