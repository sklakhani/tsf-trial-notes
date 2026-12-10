# notely — trial fixture

A tiny notes SaaS. **`docs/` is the source of truth for product behaviour.**

## Run
```bash
npm ci
npm start        # serves on PORT (default 3000)
npm test         # node --test
```
No database: in-memory store, resets on restart. No external services, no secrets.
