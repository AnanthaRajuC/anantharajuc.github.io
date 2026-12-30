---
title: "Shipping a release people can verify, from a one-person project"
date: 2026-12-16
description: "Tag checks, no stored publishing tokens, signatures, provenance and pinned builds: how a one-person project can ship releases that users can check."
tags: ["CI/CD", "GitHub", "Docker"]
image: "https://images.unsplash.com/photo-1605745341112-85968b19335b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwxMTc3M3wwfDF8c2VhcmNofDF8fGRvY2tlcnxlbnwwfHx8fDE2NDY1NzQxODE&ixlib=rb-1.2.1&q=80&w=2000"
imageCredit: {"name": "Ian Taylor", "url": "https://unsplash.com/@carrier_lost?utm_source=ghost&utm_medium=referral&utm_campaign=api-credit"}
---

I maintain [QueryAPIGate](https://github.com/AnanthaRajuC/QueryAPIGate), a gateway that turns saved SQL into REST
endpoints. It sits in front of a database and holds the password to it. Anyone who runs it is trusting that what they
downloaded is what the source code says it is, and that nobody swapped it along the way. A version number promises
neither.

This is what stands between a `git tag` and a user of QueryAPIGate, what you can check for yourself, and where it stops.
None of it needed a team or a budget.

## What one tag sets off

```text
git push origin v0.61.0
│
├── release.yml ──> sdist and wheel ──> PyPI ──> GitHub Release
│
└── docker.yml  ──> container images (plain and H2) ──> ghcr.io
                    Helm chart ──────────────────────> ghcr.io
```

Both workflows are in the repository:
[release.yml](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/.github/workflows/release.yml) and
[docker.yml](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/.github/workflows/docker.yml).

## Start by refusing to release

A tag starts everything, so the first thing each publishing job does is check the tag. A short Python script stops the
release if any of these is true. Trimmed:

```python
if tag != f'v{version}':
    found.append('Tag does not match the package version')

if subprocess.run(['git', 'merge-base', '--is-ancestor', 'HEAD', 'origin/main']).returncode != 0:
    found.append('The tagged commit is not on origin/main')

if not re.search(rf'^## \[{re.escape(version)}\] - \d{{4}}-\d{{2}}-\d{{2}}', changelog, re.M):
    found.append('CHANGELOG.md has no dated section for this version')
```

Each one is an easy mistake on a tired evening: tagging before the version bump, tagging before the pull request is
merged, or releasing something nobody described. The script has its own tests. `main` itself is protected, so every
change arrives through a pull request whose checks have passed.

## Keep no long-lived keys

A publishing token stored in your repository settings is a secret that can leak and that someone has to rotate.

GitHub Actions can give a job a short-lived identity token (OIDC) instead. PyPI accepts it directly, which it calls
*trusted publishing*. Sigstore's `cosign` trades it for a signing certificate that lasts minutes. The signature then
says *this workflow, in this repository, at this ref built this*, and I have no signing key to lose.

The workflows start read-only, and each job asks for what it needs:

```yaml
permissions:
  contents: read

jobs:
  publish:
    permissions:
      contents: read
      id-token: write       # trusted publishing to PyPI, and signing the provenance
      attestations: write   # GitHub's build provenance
```

In `release.yml`, the only job that may write to the repository is the one that creates the GitHub Release.

## Say how it was built

Not every artifact carries the same evidence, and it is worth being exact:

| Artifact | cosign signature | Build provenance | SBOM |
|---|---|---|---|
| Container images | yes, from 0.31 | yes, from 0.31 | yes |
| Helm chart | yes, from 0.31 | yes, from 0.31 | no |
| Package on PyPI | no | yes, from 0.35.1 | no |

*Provenance* records which workflow, at which commit, built the file. An *SBOM* (software bill of materials) lists
what is inside an image. Everything is signed or attested by digest, never by a tag that can be moved.

## Check it yourself

For the package, with GitHub's `gh` command:

```bash
pip download queryapigate==0.61.0 --no-deps -d .
gh attestation verify queryapigate-0.61.0-py3-none-any.whl --owner AnanthaRajuC
```

For an image:

```bash
cosign verify ghcr.io/anantharajuc/queryapigate:0.61.0 \
  --certificate-identity https://github.com/AnanthaRajuC/QueryAPIGate/.github/workflows/docker.yml@refs/tags/v0.61.0 \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

`--certificate-identity` is the part that matters. Checking only that *somebody* signed an image proves very little.
Ask who. Change the last `v0.61.0` in that identity to `v0.60.0`, and the same image is refused:

```text
Error: no matching attestations: failed to verify certificate identity
```

## Verify it in the same job

A signature nobody has ever checked may not be checkable. So the image and chart jobs end by doing what a careful user
would do, and fail if it doesn't work:

```bash
for bundle in true false; do
  cosign verify "$REF" --new-bundle-format=$bundle \
    --certificate-identity "$IDENTITY" --certificate-oidc-issuer "$OIDC_ISSUER" > /dev/null
done
gh attestation verify "oci://$REF" --owner "$GITHUB_REPOSITORY_OWNER"
```

The loop is there because each release is signed twice: as a Sigstore bundle, which current `cosign` reads, and as
the older `.sig` tag. In my tests, Sigstore's policy-controller, which lets a Kubernetes cluster refuse unsigned images,
found only the older form. An image signed with a bundle alone was refused as unsigned.

That is the kind of thing you learn only by being the user. I wrote down the whole exercise, including the cluster
policies, in
[How to verify a release before you run it](https://github.com/AnanthaRajuC/QueryAPIGate/blob/main/how-to/59-verify-a-release-before-you-run-it.md).

The package job does not verify its own provenance. That is a gap.

## Rehearse

Signing and pushing are hard to test, because they normally happen only on release day. So the image workflow can be
run by hand in rehearsal mode. It builds, pushes, signs, attests and verifies, under names ending in `-rehearsal`:

```bash
image="$image-rehearsal"   # never the real name: a rehearsal can't be mistaken for a release
```

The tag check is the one step it skips, since there is no tag. A test checks that a rehearsal never uses the real
names.

## Pin the ingredients

A build is only as trustworthy as what goes into it. A reference like `@v4` can be moved to point at different code,
so:

- every GitHub Action is pinned by its full commit SHA;
- every base image is pinned by its digest;
- the one bundled third-party binary, a database driver, is checked against a SHA-256 written in the repository.

The checksum earned its place. Twice on one day, the main Maven repository answered GitHub's runners with something
that was not the driver. The build refused it, and now tries mirrors before giving up. Because the hash decides, any
mirror will do.

Then **tests enforce the pinning**, so it doesn't depend on my memory:

```python
def test_every_base_image_is_pinned_by_digest(self):
    ...
    for image in froms:
        self.assertRegex(image, r'@sha256:[0-9a-f]{64}$')
```

Dependabot proposes the updates, so pinned doesn't have to mean stale.

**Not everything is pinned.** The image installs its Python dependencies from version ranges at build time, and the
release job installs its build tool without a version. Two builds of the same commit, weeks apart, can differ. The
SBOM tells you what an image got, not that you would get it again.

## What goes wrong anyway

Release 0.47.0 failed to publish its image. Sigstore records signatures in a public log, and the log rejected
`cosign`'s own retried upload as a duplicate. Rerunning the job fixed it. Signing now retries up to three times, and
each attempt uses new keys.

Order matters too. The GitHub Release is created only after PyPI has accepted the files, so a release page never names
files that don't exist.

## What a signature doesn't tell you

It says where something came from. It says nothing about whether the code is safe.

Some of my signed releases let a read-only API key
[delete data](https://github.com/AnanthaRajuC/QueryAPIGate/security/advisories/GHSA-p73j-4h5j-63wr). An outside review
found it. Those releases were exactly what they claimed to be, bug included.

Two more limits:

- **It is SLSA Build Level 2, not 3.** The provenance is made in the same job as the build, so a poisoned build step
  could in principle shape what gets attested.
- **It trusts my account.** Someone who took it over could tag a release, and it would be signed correctly. The public
  log would at least record it.

## If you do only five things

1. Make the workflow refuse a tag that doesn't match the code and `main`.
2. Publish with OIDC, and delete the stored tokens.
3. Attach provenance, and sign what people deploy.
4. Verify it the way a user would, with the identity spelled out, and fail the release if that fails.
5. Write a test for every rule you would otherwise have to remember.

Provenance lets people trust the supply chain. You still have to earn trust in what travels down it.
