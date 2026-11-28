# Contributing Guide

## Development Setup

```bash
# Clone and setup
git clone https://github.com/ranajahanzaib/bike-network.git
cd bike-network

make setup
make quickstart
make test
```

## Code Quality Standards

- Python: `ruff check` and `pytest tests -v` must pass 100%.
- TypeScript: `pnpm --filter web lint` and `pnpm --filter web build` must pass.
- No hardcoded secrets, no raw massive datasets committed.
