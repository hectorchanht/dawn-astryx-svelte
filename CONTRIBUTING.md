# Contributing to Dawn libraries

Anyone can open a pull request here — first-time contributors, experienced
developers, and AI-assisted contributions are all welcome. Dawn libraries are
built in the open so everyone using TypeScript/JavaScript/Svelte with AI can
share the same solutions instead of solving the same problem alone.

## Quick start

```bash
git clone https://github.com/hectorchanht/dawn-astryx-svelte.git
cd dawn-astryx-svelte
npm install
npm test
```

## The rules that matter

1. **Small PRs.** One problem, one PR. If your change is large, open an issue
   first so we can agree on direction before you spend hours.
2. **Tests are the gate.** `npm test` must pass. No test, no merge — this is
   how a one-person studio can safely accept help from anyone.
3. **Ratchet rule.** A bug fix ships with a regression test that fails before
   the fix and passes after. A lesson once learned is never unlearned.
4. **Evidence, not claims.** In the PR, show what you ran and what came out
   (test output, screenshot, before/after). "It works" is not evidence.
5. **AI-assisted PRs are welcome — disclose them.** Say which tool/agent
   helped and confirm you ran the tests yourself. Undisclosed generated code
   that the author cannot explain will be closed.
6. **Match the house style.** Follow the existing code and README language
   conventions of the repo; do not reformat unrelated files.

## Good first issues

Issues labelled `good first issue` are scoped to be finishable in one sitting
with the test suite as your guide. Comment on the issue before starting so
two people do not do the same work. Docs fixes, extra test cases, and
translation improvements are always welcome and never too small.

## Review and response

- Automated checks run first; a maintainer (human + AI triage) aims to give a
  first response within **7 days**. Silence longer than that means we missed
  it — ping the PR once, politely.
- Maintainers may ask for changes, split a PR, or close it with a reason.
  A closed PR is not a judgement on you; the reasoning will be written down.
- By contributing you agree your contribution is licensed under this repo's
  LICENSE (Apache License 2.0). Dawn repos are not all under the same licence —
  check the LICENSE file in this repo and never assume MIT.

## Security

Do not open a public issue for a vulnerability. Use GitHub's private
vulnerability reporting on this repo (Security tab), or contact the maintainer
through dawnstudio.app. We will acknowledge within 7 days.

## Code of conduct

Be kind, be specific, assume good faith. Harassment, spam, and bad-faith
contributions are removed. The maintainer's decision on conduct is final.
