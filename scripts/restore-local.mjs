import {resolve} from 'node:path';
import {restoreBackup,cliArgs} from './local-backup.mjs';
try{const args=cliArgs(process.argv.slice(2));if(typeof args.file!=='string')throw new Error('Provide --file PATH. Restore checks only unless --apply is supplied.');console.log(JSON.stringify(await restoreBackup({file:resolve(args.file),dataDir:resolve(args['data-dir']||process.env.OMART_DATA_DIR||'data'),apply:args.apply===true,serverStopped:args['server-stopped']===true}),null,2))}catch(error){console.error(error.message);process.exitCode=1}
