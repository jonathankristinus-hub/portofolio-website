// Isi dari WordPress, hasil `npm run cms:pull`. Selama cms.json masih {}, situs memakai data bawaan di folder ini.
import snapshot from './cms.json' with { type: 'json' };
export const cms = snapshot;
