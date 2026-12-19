# LORD VERIFY · Web Beta 02

[Open the free web check](https://omarfahad430-web.github.io/lord-verify/) · [Feedback on X](https://x.com/LordAIEvidence)

Choose a claim and press Verify. The default example is a public GitHub pull request. Switch from “was merged” to “was not merged” on the same link and compare the verdicts. For a line count, choose the Python option and use Load example. Compare 243 with 244.

The app reads public GitHub data from your browser. No login or installation. No remote code execution or payment. Analytics are optional. No affiliation with GitHub or the example projects. This repository contains only the web checker.

## Scope
For each valid PR, the checker requests GitHub metadata and the merge-status endpoint. Both come from GitHub and use the same API quota. Disagreements, missing evidence and ambiguous 404 responses yield Unverified. A closed PR may be unmerged. A merge does not establish authorship, safety or that a change works. Files must be public UTF-8 Python sources pinned to a full commit on GitHub or Gist, up to 512 KiB. Blank and comment lines count. PR responses are limited to 2 MiB. Redirects, bad links, rate limits or inconsistent metadata may produce Unverified. The PR report records the second URL and response status, plus the digest of a recognized 404 body. The JSON report contains the link, observation, time and response hash. It is unsigned and can be edited. Recheck the original before relying on it.

## Independent pilot
Use two pairs of comparable unfamiliar PRs. Check one pair manually and the other with this tool. Alternate order between testers. Include closed unmerged and merged examples. Time each review from opening the link to a decision, including errors. Compare with the original on GitHub. Send times, mistakes and optional price interest to @LordAIEvidence. Never share credentials or private information. Interest does not count as a purchase.

## Privacy
The site is hosted by GitHub Pages. GitHub receives network data including IP and requested paths. Use public links only. Consent enables aggregated counts of page loads, coarse source, checks by category, verdict, duration and report requests. Browser choice and visit time expire after 30 days. The intake service receives network metadata. Project URLs, content and visitor identifiers are excluded from the event payload. Totals cover the last 30 days. Older totals are removed with new activity. Change your choice on the page. Reports stay on your device unless you share them. X handles feedback according to its policies. Do not post confidential information.

[Privacy and support](https://omarfahad430-web.github.io/lord-verify/privacy.html)


## Rights and permissions

© 2026 LORD VERIFY. [Rights notice · إشعار الحقوق](NOTICE.txt)

Use the hosted checker and share its link. No open-source license is granted. GitHub terms and applicable law still apply.
