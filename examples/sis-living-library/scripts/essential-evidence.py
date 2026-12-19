"""Compare two private Essential builds against an independently supplied SHA-256."""
import argparse
import json
from pathlib import Path
import sys
import zipfile

from verify_artifact import IntegrityError, require, sha, verify_product


def compare(first, second, digest, revision):
    require(not first.samefile(second), 'Supply separate build outputs')
    for candidate in (first, second):
        result = verify_product(candidate, digest)
        require(result['edition'] == 'essential', 'Expected Essential')
        require(result['sourceRevision'] == revision, 'Unexpected source revision')

    # Negative control: ensure the verifier actually enforces the supplied digest.
    wrong = ('1' if digest.startswith('0') else '0') + digest[1:]
    try:
        verify_product(first, wrong)
    except IntegrityError as error:
        if str(error) != 'Trusted product checksum mismatch':
            raise
    else:
        raise IntegrityError('Verifier accepted the negative control')

    raw = first.read_bytes()
    require(raw == second.read_bytes() and sha(raw) == digest, 'Build outputs changed')
    with zipfile.ZipFile(first) as archive:
        manifest = json.loads(archive.read('RELEASE-MANIFEST.json'))
    return {
        'integrity': result,
        'bytes': len(raw),
        'matchingOutputs': [first.name, second.name],
        'mismatchRejected': True,
        'inventory': manifest['files'],
        'scope': 'Byte equality only. Build independence, install, rights and delivery require separate evidence.',
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('first', type=Path)
    parser.add_argument('second', type=Path)
    parser.add_argument('--sha256', required=True)
    parser.add_argument('--revision', required=True)
    args = parser.parse_args()
    try:
        print(json.dumps(compare(args.first, args.second, args.sha256, args.revision), indent=2))
    except (IntegrityError, OSError, ValueError, zipfile.BadZipFile) as error:
        sys.exit(f'Essential evidence rejected: {error}')
