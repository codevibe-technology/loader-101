# Security policy

## Supported versions

Security fixes are made for the latest published version of `loader-101`.

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Use GitHub's
[private vulnerability reporting](https://github.com/codevibe-technology/loader-101/security/advisories/new),
or email **hello@codevibe.in** with "Security: loader-101" in the subject.

Include what you found, how to reproduce it, and the version affected. We aim to acknowledge
reports within 2 working days and will keep you updated until it is resolved.

Areas we care about most: anything that lets option values or labels inject markup or CSS, and
anything in canvas code that can hang or leak in a browser.
