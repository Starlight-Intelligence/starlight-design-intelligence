import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const EXPECTED = Object.freeze({
  'mini-frank-blue-eyes-sheet.jpg':'ffbc71301d7a0aebcd6c0c07eac40d8c0fd07b0adea1345076d2e338094e91a3',
  'Mini-Frank-Cast-Model-Sheet.png':'09bb733175c5f1f2f37f88698f8e56e48ca16ad8536d70eafc1408cd82b99fb5'
});
const PINNED_HEX = /^[a-f0-9]{64}$/;
/**
 * Check one observed file SHA-256 (lowercase hex) against a trusted pin.
 * The V5 host sheet pin is a SHA-256 commitment: SHA-256 of the lowercase hex digest,
 * exactly as frankxai/visual-intelligence core/mini-frank.mjs isV5 defines it, so the
 * private asset digest itself never appears in this public repository. The companion
 * sheet pin is the digest itself.
 */
export function matchesExpected(name, digest, expected = EXPECTED){
  if(typeof digest!=='string' || !PINNED_HEX.test(digest)) return false;
  const pin = expected?.[name];
  if(typeof pin!=='string' || !PINNED_HEX.test(pin)) return false;
  return name === 'mini-frank-blue-eyes-sheet.jpg'
    ? createHash('sha256').update(digest).digest('hex') === pin
    : digest === pin;
}
export async function verifyMiniFrankMasters(directory){
  const assets=[];
  for(const [name,hash] of Object.entries(EXPECTED)){
    let observed=null,bytes=null,status='MISSING';
    try {const data=await readFile(resolve(directory,name));bytes=data.length;observed=createHash('sha256').update(data).digest('hex');status=matchesExpected(name,observed)?'VERIFIED':'HASH_MISMATCH';}
    catch(e){if(e.code!=='ENOENT')throw e;}
    assets.push({name,...(name.endsWith(".jpg") ? {sha256_commitment:hash} : {expected_sha256:hash}),observed_sha256:observed,bytes,status});
  }
  return {schema:'starlight.mini_frank_master_verification.v1',reference_revision:'V5',master_verified:assets.every(a=>a.status==='VERIFIED'),assets};
}
export function assertCanonicalGenerationAllowed(verification,attachmentNames){
  if(!verification?.master_verified || verification.reference_revision !== 'V5' ||
     verification.assets?.length !== 2 || !Object.keys(EXPECTED).every(name =>
       verification.assets.some(a => a.name === name && a.status === 'VERIFIED' &&
         matchesExpected(name, a.observed_sha256))))throw Error('CANONICAL_REFERENCE_BLOCKED: both authentic masters must pass SHA-256');
  for(const asset of verification.assets)if(!attachmentNames.includes(asset.name))throw Error('CANONICAL_REFERENCE_BLOCKED: generation input missing '+asset.name);
  return true;
}
if(process.argv[1]&&import.meta.url===new URL('file://'+resolve(process.argv[1])).href){
  const dir=process.argv[2];if(!dir){console.error('Usage: node scripts/verify-mini-frank.mjs <private-masters-directory> [receipt-output.json]');process.exitCode=2;}
  else{const receipt=await verifyMiniFrankMasters(dir);if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt,null,2));if(!receipt.master_verified)process.exitCode=1;}
}
