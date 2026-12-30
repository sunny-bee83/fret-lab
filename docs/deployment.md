# Deployment and rollback

Run `npm test` and `npm run test:browser` before release. The workflow runs checks only. Hosting remains on GitHub Pages.

## Release procedure

1. Push a topic branch and open a pull request. Review the diff, especially
   generated output, CNAME, public analytics settings and offline cache changes.
2. Wait for both GitHub Actions jobs (test and browser). To enforce this, configure
   a main branch ruleset requiring pull requests and both status checks after
   their first successful run. The workflow alone cannot block a direct Pages push.
3. Merge after review. Keep the existing Pages source and custom domain.
4. Verify the live site in light and dark modes. Switch Circle → Progressions →
   Circle, play a bar, check TAB, reload a shared link and test offline reload
   after the service worker is active.
5. If needed, revert the release commit in a new branch, run the same checks
   and merge the revert. For a merge commit use git revert -m 1 with its SHA.
   Confirm the old behavior in a fresh browser and a previously cached session.

All files published by Pages are public. Never commit credentials or private
data, including in generated HTML, logs, test fixtures or share URLs.
