# Contributing to Jhon Ladines' Portfolio

Thank you for your interest in contributing! Whether you are fixing a bug, improving accessibility, optimizing performance, or suggesting a new feature, your help is welcome.

## Development Standards

1. **Modular PascalCase Architecture:** Keep code organized inside designated PascalCase folders (`UI/`, `Services/`, `Infrastructure/`, `Validators/`, `Models/`, `Repositories/`, `Controllers/`).
2. **Keep Files Focused:** Keep TypeScript and Rust source files modular and concise (`<= 300` lines per file).
3. **Strict Typing & Validation:** All client inputs use Zod schemas (`client/src/Validators/`); all Rust API payloads are validated in `server/src/Validators/`.
4. **Secret Safety:** Never commit `.env` files, API keys, database URLs, or passwords. Only update `.env.example` when adding a new configuration key.
5. **Formatting:** Run Prettier on all client changes before opening a pull request (`cd client && bun run format`).

## How to Contribute

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Make your changes following the standards above.
3. Run all verification checks locally:
   ```bash
   # Client checks
   cd client
   bunx tsc --noEmit
   bun run format:check
   bun run test

   # Rust server checks
   cd ../server
   cargo check --all-targets
   cargo test
   ```
4. Open a Pull Request describing:
   - What changed and why
   - How you tested it
   - Screenshots (for UI changes)

## Need Help?

Open a GitHub Discussion or reach out via **contact@jhonladines.top**.
