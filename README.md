# Merkle Proof Lab · Block 1207

A browser-only starter for **Prove Records with Merkle Trees** (Blockchain and Cryptocurrencies, Module 1). Build a Merkle root from eight practice payments, change one payment to see which nodes change, then generate a Merkle proof for one payment. All data is fictional.

## Open the lab

Use the [hosted lab](https://kalvium-program.github.io/blockchain-merkle-proof-starter/). You don't need an account, a wallet, or to edit any code.

**Offline:** click **Code → Download ZIP**, extract it, and open `index.html` in any current browser. SHA-256 runs in plain JavaScript (`sha256.js`), so the lab also works from a local file with no server.

## How it works

- Each payment is hashed with SHA-256 as UTF-8 text. That hash is a **leaf**.
- Pairs are joined as hex text (left + right) and hashed again, level by level, until one **root** is left.
- **Trusted root in block header** is the root of the original eight payments.
- **Show proof** lists the sibling hash at each level for the selected payment, rebuilds the root, and compares it with the trusted root.

This is a teaching model. Bitcoin uses double SHA-256 on raw transaction bytes and shows hashes in reversed byte order, but the tree logic is the same.

Values are not saved when you reload, so take each screenshot before you switch tasks.
