# Changesets

Every pull request that changes what users of `loader-101` get (a new loader, a fix, a new
option) adds a changeset:

```bash
pnpm changeset
```

Pick `loader-101`, choose the bump (patch for fixes, minor for new loaders or options while we
are below 1.0), and write one line a user understands. The file goes into the PR. When the PR
is merged, the release workflow opens a "chore: version packages" PR that bumps the version and
writes CHANGELOG.md; merging that PR publishes to npm.
