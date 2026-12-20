# Public distribution boundaries

The public project contains the original reference backend, reusable dashboard, fake-host demo, sanitized protocol vectors and reproducible checks. The engineering narrative is in [case-study.md](case-study.md).

Household audit notes under `docs/audit/` remain local and ignored. Deployment snapshots, backups, recovery keys, raw captures, live HA configuration and a separately maintained third-party backend are not public artifacts. Ignoring a path does not remove anything previously committed; inspect history before publishing a repository or changing its visibility.

Run:

```sh
python scripts/check_public_content.py
npm run check
python -m unittest discover -s tests -v
python scripts/package_release.py
```

The content check scans tracked and non-ignored files for common secret patterns, household network identifiers and private workspace links. It prints filenames and rule names, never matched values. It is a review aid, not proof that every sensitive value has been found. Inspect the staged diff and the ZIP contents as well.

The runtime ZIP is built from an allowlist in `scripts/package_release.py`; it does not collect the workspace or private backend. GitHub CI builds that same artifact. The optional adapter's extended recall service depends on a separate backend extension and must not be advertised as a stock upstream feature.

A prepared local tree is not a published release. Review changes, licensing and repository visibility before pushing or publishing. No deployment archive should be attached merely because it exists locally.
