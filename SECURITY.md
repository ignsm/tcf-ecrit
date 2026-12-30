# Security

The app stores an AI provider API key in the browser, so a flaw that lets a page script or another site read `localStorage`, or that sends the key anywhere other than the configured provider, is a security bug.

## Reporting

Please do not open a public issue. Use **Security → Report a vulnerability** on the repository page (GitHub private vulnerability reporting). You should get an answer within a week.

## Scope

In scope: the code in this repository and the published build.

Out of scope: the AI providers themselves, browser extensions that read page content, and a device another person can already use.
