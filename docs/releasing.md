# Releasing

## Making a release

Is there new text in the interface? Update the translations first, see [Merging translations](merging-translations.md). A release doesn't have to wait for them, because missing translations are shown in English.

1. On GitHub, open **Actions**, then **Release**, and choose **Run workflow** on `master`.
2. Wait for the draft to appear under **Releases**. Check the version, the notes and the two files.
3. Publish the draft. GitHub creates the tag, and `releases/latest` now points to the new version.

Many people download the latest release automatically, so check the draft well.

Did something else get merged before you published? Run the workflow again. It replaces every draft, including text you changed by hand. Published releases are never changed.

Don't change the version in the draft. The files are built for the version that the workflow chose.

## How the version is chosen

`git-cliff` looks at the commits since the last tag:

| Commits since the last tag     | Example, after v2.0.0 |
| ------------------------------ | --------------------- |
| At least one breaking change   | v3.0.0                |
| Otherwise, at least one `feat` | v2.1.0                |
| Only other types               | v2.0.1                |

The workflow stops when there is nothing new to release, or when a commit since the last tag has no valid type.

The version isn't in `package.json`, only in the git tag. During the build it's available as the environment variable `VERSION`, and in the code as `import.meta.env.VERSION`. The About page of the settings shows it, with a link to the release. Other builds don't have one, and show "Development build".

To see the next version and its notes on your own computer, run `git fetch --tags`, and then `npx git-cliff --unreleased --bumped-version` or `npx git-cliff --unreleased --bump`.

## Where it's set up

- `.github/workflows/release.yml` checks, tests, builds and makes the draft.
- `.github/workflows/pull-request-title.yml` checks the title of a pull request.
- `cliff.toml` has the allowed types, the headings and the layout of the notes. The title check and the release both use it.

Pull requests can only be squashed. This is a setting of the repo on GitHub: merging in another way would put commits without the format on `master`.
