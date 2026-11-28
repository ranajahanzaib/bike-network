# Contributing to Bike Network Atlas

Thank you for your interest in contributing to **Bike Network Atlas**! We welcome contributions from transportation researchers, data scientists, software engineers, and urban mobility enthusiasts.

## How to Contribute

1. **Fork the Repository**: Fork the repository to your GitHub account.
2. **Clone Your Fork**:
   ```bash
   git clone https://github.com/<your-username>/bike-network.git
   cd bike-network
   ```
3. **Set Up the Development Environment**:
   ```bash
   make setup
   make quickstart
   ```
4. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
5. **Implement Changes & Tests**:
   - Write clear, typed, and documented code.
   - Add unit tests under `tests/unit/` or integration tests under `tests/integration/`.
6. **Verify Standards**:
   ```bash
   make test
   make lint
   make build
   ```
7. **Submit a Pull Request**: Push changes to your fork and open a pull request against `main`. Provide a concise description of the motivation and analytical methodology.

## Code Standards

- **Python**: Formatted and linted with `ruff` (target Python 3.12).
- **TypeScript**: Strict typing with no `any` where typed interfaces exist.
- **Scientific Integrity**:
  - Distinguish completed rider flow pressure from physical dock availability.
  - Never commit credentials, API keys, or raw massive datasets to Git.
  - Document assumptions, units, and limitations for any derived metrics.

## Reporting Issues

Please report bugs or submit feature requests through [GitHub Issues](https://github.com/ranajahanzaib/bike-network/issues). Include steps to reproduce, sample queries, and relevant environmental details.
