# Security policy

Rupa holds S3 keys for your buckets and decodes images it didn't make, so anything that leaks a key or lets a client reach a bucket it wasn't given matters a lot. Thanks for looking.

## Reporting a vulnerability

Please don't open a public issue. Report it privately through GitHub: go to the [Security tab](https://github.com/zakiego/rupa/security/advisories/new) and choose "Report a vulnerability". Only the maintainer sees the report.

Include what you found, how to reproduce it, and what an attacker could do with it. A proof of concept helps but isn't required. Add the Rupa version or commit you run.

Test against your own instance, not one someone else runs.

You'll get a reply within 7 days. Once a fix ships, the advisory is published with credit to you, unless you'd rather stay anonymous.

## Supported versions

Only the latest release gets security fixes. Until the first release is tagged, that's the latest commit on `main`.

## Scope

In scope:

- Calling any `/v1` route without a client token, or learning a token or a bucket key
- Reading from or writing to a bucket that isn't listed for your client
- Writing outside the variant prefix, or overwriting an original
- An image that crashes the service, hangs it, or takes far more memory than its size explains

Out of scope:

- Bugs in the image decoders themselves, unless Rupa makes them reachable in a way it shouldn't. Report those upstream.
- Denial of service by someone who already holds a valid client token. Tokens are for apps you trust.
- The marketing site and docs, unless they expose something sensitive.

## How Rupa protects your data

- Rupa only reads the original and writes variants under the prefix you set. It never deletes anything.
- Each client token is limited to the buckets listed for it in the config.
- The config, with every key and token, is one file you mount as a secret. Nothing is stored anywhere else.
