import {resolve} from 'node:path';
import {createBackup,cliArgs} from './local-backup.mjs';
try{const args=cliArgs(process.argv.slice(2));console.log(JSON.stringify(await createBackup({dataDir:resolve(args['data-dir']||process.env.OMART_DATA_DIR||'data'),outputDir:resolve(args['output-dir']||'backups')}),null,2))}catch(error){console.error(error.message);process.exitCode=1}
