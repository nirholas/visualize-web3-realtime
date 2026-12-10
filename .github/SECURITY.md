# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do NOT open a public issue.**
2. Email **security@swarming.world** with:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
3. You will receive a response within **48 hours**.
4. We will work with you to understand, fix, and disclose the issue responsibly.

## Scope

This policy covers:
- The `@web3viz/*` npm packages
- The swarming.world web application
- The agent executor server

## Acknowledgments

We appreciate security researchers who help keep swarming.world safe. Reporters will be credited in the security advisory (unless they prefer to remain anonymous).

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. Run it on Node 24 LTS, or Node 22.20 or later. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Transport (WebSocket relay and executor) | `packages/swarming-collab-server` (Dockerfile on `node:24-alpine`) and `packages/executor` listen on plain `ws://` and `http://`. They do not terminate TLS themselves. | Run them behind a TLS-terminating proxy or load balancer built on OpenSSL 3.5 or later (for example current nginx, Caddy or a managed Google Cloud or Cloudflare edge) so browsers negotiate X25519MLKEM768 on the public hop. The Alpine image uses the OpenSSL bundled with Node 24, which offers it for outbound connections. |
| Outbound API keys | The executor's SperaxOS client (`SPERAXOS_URL`) sends its API key as a Bearer `Authorization` header on every call, including the event stream (`subscribeEvents`), so the key never appears in a URL. The browser hook `useAgentEvents` can only pass a key as an `apiKey` query parameter, because browsers cannot set WebSocket headers; that key is `NEXT_PUBLIC_SPERAXOS_API_KEY`, which ships to every visitor and must be a public, read-only key. | Bearer secrets are symmetric and not exposed to quantum key-recovery. Point `SPERAXOS_URL` at an `https://` endpoint. Keep server keys in the environment, never in the repository or in a `NEXT_PUBLIC_` variable. |
| Session identifiers | x402 sessions (`lib/x402/sessions.ts`) and agent bridge events (`packages/agent-bridge`) use `crypto.randomUUID()`. | 122 bits from the operating system CSPRNG. |
| Randomness | The `Math.random()` calls in this repository drive demo data, the mock provider and plugin, playground presets, project templates, animation and non-secret graph node ids. | None gate access or protect a secret, so they are intentionally left on `Math.random()`. |
| DID document | `public/.well-known/did.json` is an empty `did:web` document with no verification methods, authentication or assertion keys. | No key material is published, so there is nothing to migrate. When a key is added, publish an ML-DSA-65 verification method beside the classical one. |
| Keys and signatures | A scan with three.ws `pq-scan` finds no key exchange, signature or wallet key code in this repository, and there are no committed private keys. | Nothing to migrate beyond the transport above. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
