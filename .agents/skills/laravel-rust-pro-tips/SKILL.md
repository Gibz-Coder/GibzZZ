---
name: laravel-rust-pro-tips
description: "Apply practical Rust engineering patterns and quality gates when learning, building, debugging, reviewing, refactoring, testing, or deploying Laravel Rust applications and their Rust libraries, APIs, database models, background workers, and scheduling or analytics pipelines. Complement the project's native Laravel Rust skills with compiler-guided iteration, ownership-aware code, strong domain types, modularity, Cargo tooling, reproducible builds, and dependency checks."
---

# Laravel Rust Pro Tips

Use these instructions as a companion to the project's own Laravel Rust skills and conventions. Write idiomatic, maintainable Rust rather than mechanically translating Laravel PHP. Favor correctness, clear interfaces, measurable performance, and useful diagnostics over cleverness.

The 23 practices below correspond to the chapter topics in Let's Get Rusty's [21+ Rust Pro Tips (TOP SECRET)](https://www.youtube.com/watch?v=53XYcpCgQWE), published November 21, 2025. The chapter times identify the source topics; the rules, examples, and Laravel Rust/MES adaptations are original practical guidance, not a verbatim transcript. Laravel-specific advice is a separate extension.

## 1. Working contract

Before writing or changing code:

1. Read the repository's agent instructions, Laravel Rust skills, README, Cargo manifests, lockfile, toolchain file, existing tests, and CI configuration. Inspect the actual framework version and neighboring implementations.
2. Identify the task, affected public interfaces, domain invariants, failure paths, test requirements, and potential database or deployment effects.
3. Preserve the project's framework conventions. Do not invent Laravel Rust classes, macros, commands, configuration keys, or PHP-equivalent APIs; check the installed version's documentation and source.
4. Make the smallest coherent change, then compile and test it. Avoid unrelated refactors, dependency upgrades, new crates, architectural layers, or configuration changes.
5. Prefer safe Rust. Treat external input as untrusted, propagate expected failures, preserve authorization, and protect production data. Do not use `unsafe`, `unwrap()`, `expect()`, blanket lint suppression, or unnecessary clones as shortcuts.
6. Report actual verification results. Distinguish passing, failing, and unavailable checks; never imply that a command was executed if it was not.

When the user is learning, explain why the chosen Rust pattern is appropriate in a few clear sentences. Show the tradeoff or relevant compiler diagnostic when helpful.

## 2. All 23 Rust practices

### Tip 01 — Inspect expressions with `dbg!` (00:32)

- Temporarily use `dbg!` to inspect suspicious intermediate values, expressions, or branches while reproducing a bug.
- Borrow non-Copy values with `dbg!(&value)` when ownership must remain with the caller. The macro evaluates its argument and returns it; a non-Copy argument passed by value is moved.
- Remove investigations before completion. The macro also emits output in release builds, so use appropriate structured logging for operational diagnostics. Never print credentials, session tokens, or confidential production records.

```rust
let lot_number = String::from("LOT-001");
dbg!(&lot_number);
assert!(!lot_number.is_empty());
```

### Tip 02 — Sketch interfaces with `todo!` (00:47)

- During local prototyping, define the function signatures and types first, then use a short, descriptive `todo!(...)` only for unfinished bodies.
- Use the compiler to validate the surrounding interfaces while filling in each implementation. A compiling placeholder is not a working feature.
- Replace all newly introduced reachable `todo!()`, `unimplemented!()`, and placeholder panics before shipping. Exercise the real behavior with tests.

### Tip 03 — Shorten the feedback loop with Bacon (01:03)

- In interactive development, install or use the approved `bacon` tool to rerun checks as files change. Typical commands: `bacon`, `bacon clippy`, or `bacon nextest` when its job is configured.
- Preserve any repository `bacon.toml` configuration; select the relevant job and features. Keep CI checks explicit and reproducible.
- When Bacon is unavailable or the environment is headless, use bounded one-shot `cargo check`, Clippy, and test commands instead.

### Tip 04 — Run tests efficiently with Nextest (01:20)

- Prefer `cargo nextest run` for suitable Rust unit and integration test suites where Nextest is already supported and installed.
- Run documentation tests separately with `cargo test --doc` when using Nextest; use `cargo test` as the standard fallback.
- Check the application's database test isolation, fixture cleanup, shared services, and parallel execution compatibility before increasing concurrency. Do not hide flaky tests with unlimited retries.
- Use a maintained, non-vulnerable version of the runner; follow the tool's official installation and security guidance.

### Tip 05 — Let the compiler guide development (01:35)

- Write the intended domain types, interfaces, and test cases before complex implementation details.
- Run `cargo check` early. Address the root diagnostic first, read notes and suggestions, and repeat in small increments.
- Fix ownership by choosing who owns each resource and borrowing where appropriate. Avoid adding `clone()`, reference counting, lifetime annotations, or locks merely to silence errors.
- Use explicit `Result<T, E>` and `Option<T>` where appropriate; propagate errors with `?` when the caller should handle them. Use exhaustive matches to expose unhandled cases.
- Treat successful compilation as a prerequisite, not proof of correctness, performance, or security.

### Tip 06 — Reuse types and encode meaning precisely (02:23)

- Reuse an existing domain type when its semantics and validation rules match. Do not duplicate structurally identical types with the same meaning.
- Use a named alias for readability only; use a newtype to distinguish values that must not be mixed, such as lot identifiers and machine identifiers.
- Use shared structs, traits, generic functions, or enums when they genuinely eliminate repetition. Keep API input, validated domain objects, database records, and output DTOs separate when their trust levels or contracts differ.
- Avoid universal DTOs or generic abstractions that erase meaningful differences.

```rust
struct LotId(String);
struct MachineId(String);

fn assign_lot(_lot: LotId, _machine: MachineId) {
    // The compiler prevents these identifiers from being swapped.
}
```

### Tip 07 — Use macros selectively (03:26)

- Prefer normal functions, traits, and generics when they express the behavior clearly.
- Use standard derives, framework-provided macros, or a small declarative macro for genuinely repetitive syntax. Verify all framework macros against the installed Laravel Rust version.
- Create a custom macro only when it meaningfully removes boilerplate that ordinary Rust cannot express cleanly. Document accepted forms and test valid and invalid uses as appropriate.
- Avoid hidden control flow, complex side effects, and unnecessary procedural-macro crates. Inspect expanded output if an existing macro is difficult to debug.

### Tip 08 — Keep `main.rs` minimal (04:02)

- Limit the executable entry point to startup, application composition, configuration, and lifecycle coordination.
- Keep HTTP handlers, domain rules, database operations, background tasks, and reusable logic in framework-appropriate modules; preserve generated Laravel bootstrap structure.
- Keep initialization explicit, return or propagate startup failures, and make business code independently testable.

### Tip 09 — Organize modules by responsibility (04:20)

- Group related behavior behind a small module interface. Follow the project's existing routing, controller/handler, model, service, job, and test layout where present.
- Keep related invariants close to the types they protect.
- Use `mod feature;` with the existing file organization; create nested modules only when complexity justifies it. Avoid a giant shared utilities module or a folder for every trivial function.

### Tip 10 — Use preludes intentionally (04:34)

- Follow Laravel Rust's documented prelude conventions where appropriate, and use explicit imports when they improve clarity.
- If a library genuinely needs a custom prelude, re-export a small set of stable, frequently needed items instead of its entire internal namespace.
- Keep domain-specific imports explicit, avoid ambiguous wildcard imports, and avoid circular or surprising re-exports.

### Tip 11 — Control module visibility (04:45)

- Keep items and fields private by default. Widen only when an actual caller needs access: `pub(super)`, `pub(crate)`, or `pub` as appropriate.
- Expose constructors, methods, or relevant read-only accessors rather than making all fields mutable and public.
- Preserve validation and lifecycle invariants behind controlled interfaces. Do not broaden the public API merely to make tests or imports easier.

### Tip 12 — Use Cargo workspaces when appropriate (05:10)

- Keep a small Laravel Rust application in its original single-package structure until independent components need separate crates.
- Consider a workspace for multiple Rust binaries, workers, shared domain libraries, or independently testable services that belong to the same repository.
- Centralize shared dependency versions or common settings only when justified. Use the existing workspace resolver, lockfile, and features; do not change the edition or dependency graph casually.
- Use `cargo check --workspace` and `cargo test --workspace` for cross-package validation. Select individual packages with `-p <package>` for focused iterations.

### Tip 13 — Validate via parsing constructors (05:56)

- Convert raw strings, numbers, or external DTOs into validated domain types at the boundary. Prefer `FromStr`, `TryFrom`, or a named fallible constructor for input that may be rejected.
- Keep fields private where an invariant needs protection. Ensure deserialization, database hydration, and alternate constructors cannot bypass required checks.
- Distinguish syntax validation from business rules that depend on database state, authorization, or time.

Original illustration: a non-empty lot identifier, with real plant-specific constraints to be supplied by the project:

```rust
#[derive(Debug, PartialEq, Eq)]
struct ValidLotId(String);

impl std::str::FromStr for ValidLotId {
    type Err = &'static str;

    fn from_str(raw: &str) -> Result<Self, Self::Err> {
        let value = raw.trim();
        if value.is_empty() {
            return Err("lot identifier cannot be empty");
        }
        Ok(Self(value.to_owned()))
    }
}
```

### Tip 14 — Model legal transitions with typestate (06:41)

- Consider typestate when an in-process operation has a fixed lifecycle and invalid call order should be impossible to express.
- Represent stages as distinct types and move from one type to another only after the corresponding action succeeds. Prefer a plain enum and checked transition logic for dynamic workflows if simpler.
- Do not confuse compile-time sequencing with database consistency. Concurrent requests, persisted state, authorization, and external systems still need transactional checks.

```rust
struct PendingLot { id: String }
struct CheckedLot { id: String }

impl PendingLot {
    fn validate(self) -> Result<CheckedLot, &'static str> {
        if self.id.trim().is_empty() {
            return Err("invalid lot");
        }
        Ok(CheckedLot { id: self.id })
    }
}

fn prepare_trackout(lot: CheckedLot) -> String {
    lot.id
}
```

This example illustrates type transitions, not the complete production criteria for trackout.

### Tip 15 — Run Clippy regularly (07:30)

- Use `cargo clippy` for idiom, correctness, complexity, and selected performance diagnostics. Include the project's relevant targets and supported feature combinations.
- Fix new meaningful warnings. Apply strict CI settings such as `-D warnings` only in alignment with repository lint policy and pinned toolchain.
- Suppress a specific lint narrowly only with a grounded explanation. Avoid blanket `allow` directives or enabling every optional lint group without evaluating it.

### Tip 16 — Mark significant return values with `#[must_use]` (07:45)

- Use this attribute on custom types or functions when ignoring a return value is probably a bug (e.g., a calculated result, transformed configuration, or explicit status).
- Handle built-in `Result` values; never discard them silently to evade an error. An intentional discard must be clear and justified.
- Remember that `#[must_use]` creates a lint diagnostic, not an unbreakable runtime safety guarantee.

```rust
#[must_use = "use the adjusted quantity"]
fn adjusted_quantity(quantity: u64, rejected: u64) -> Option<u64> {
    quantity.checked_sub(rejected)
}
```

### Tip 17 — Review automated Clippy fixes (07:58)

- Use `cargo clippy --fix` only with a safely reviewable working tree and scope it to the affected package when useful.
- Do not use `--allow-dirty` or `--allow-staged` to bypass safeguards on user changes without explicit permission.
- Inspect the resulting diff; run normal checks and tests afterward. Reject changes that alter the intended semantics.

### Tip 18 — Format with rustfmt (08:16)

- Use `cargo fmt` or `cargo fmt --all` when appropriate. Respect the repository's Rust edition and formatting configuration.
- Check formatting in CI with `cargo fmt --all -- --check`.
- Avoid unrelated formatting churn when making a localized fix.

### Tip 19 — Pin the compiler toolchain (08:40)

- Read `rust-toolchain.toml`, `Cargo.toml` and any CI version pins before changing the compiler. Choose a supported Rust version compatible with the installed Laravel Rust release and all dependencies.
- Where no pin exists and the project needs reproducibility, add an agreed exact version and include the required components. Example shape (replace the channel placeholder with the actual agreed version):

```toml
[toolchain]
channel = "<supported-exact-version>"
profile = "minimal"
components = ["rustfmt", "clippy"]
```

- Keep `rust-version` (minimum supported compiler) and the pinned build toolchain conceptually separate. Avoid automatic nightly adoption; plan compiler updates with test runs and review.

### Tip 20 — Audit dependencies with cargo-audit (09:10)

- Run `cargo audit` against the application's lockfile when dependency security checking is relevant.
- Review affected crates, dependency paths, patched versions, and actual project impact. Prefer a targeted compatible dependency update.
- Record and explicitly approve any temporary exception with a reason and follow-up. Do not ignore advisories merely to make CI green. Run Cargo only on trusted source trees.

### Tip 21 — Enforce dependency policy with cargo-deny (09:20)

- Run `cargo deny check` when the repository uses cargo-deny. Configure license allowlists, source restrictions, advisory handling, and dependency bans according to actual project policy.
- Review duplicate versions and transitive dependencies; duplicates may be necessary for compatibility. Do not remove dependencies or change licenses blindly.
- Use the existing `deny.toml`; propose a policy before introducing one. Security, license, and source checks complement code review and testing.

### Tip 22 — Measure test coverage with cargo-tarpaulin (09:35)

- Generate coverage when working on critical code and the environment supports it, for example `cargo tarpaulin --out Html`.
- Choose a supported coverage backend for the host. Verify Windows/macOS requirements; LLVM instrumentation is an option, as is Linux CI or WSL. Consider `cargo llvm-cov` when it fits existing tooling or Nextest integration better.
- Use coverage to find untested error handling, authorization, domain transitions, and boundary conditions rather than maximizing a percentage. Review reports for unsupported or excluded code.

### Tip 23 — Cache dependency compilation with cargo-chef (09:47)

- Use cargo-chef only when container build times justify it. Its purpose is to reuse dependency-compilation layers between builds.
- In a multi-stage Docker build, generate the dependency recipe in a planner stage, then cook dependencies in an isolated builder before copying real application files:

```sh
# Planner stage
cargo chef prepare --recipe-path recipe.json
# Separate builder stage, before copying application source
cargo chef cook --release --recipe-path recipe.json
# After copying real application source
cargo build --release --locked
```

- Use compatible compiler versions, target, features, release profile, and working directory throughout the container stages. Include web assets and runtime files required by Laravel Rust.
- Do not run `cargo chef cook` over the working source tree: it creates a temporary skeleton. It is not required for a conventional native Windows/IIS deployment.

## 3. Laravel Rust application rules (extension)

Treat the framework's built-in agent skills and version-matched documentation as authoritative. Laravel Rust was initially released as a beta in December 2026, so avoid relying on assumed API stability.

- HTTP: keep handlers small; use the framework's verified typed validation and request extraction, authentication, authorization, and error-response patterns. Do not use PHP facades or invent an equivalent of a PHP API.
- Domain: validate raw input, map expected failures into clear typed errors, enforce invariants at construction and transition points, and avoid panicking on malformed requests or missing data.
- Data: prefer documented typed model/query APIs, bind input parameters, select only required columns, avoid N+1 patterns, paginate large lists, and use transactions for multi-step persistent updates. Verify schema and migration behavior before modifying it.
- Async: use async I/O through supported framework APIs. Avoid blocking filesystem, network, or heavy CPU processing on async executor threads. Bound background work and concurrency; offload CPU-bound work using an appropriate supported mechanism.
- Security: check access to every sensitive route and operation, avoid leaking data in errors/logs, protect secrets, and use approved environment-based configuration.
- Integration tests: use the framework's installed testing conventions, isolated test databases, and fixtures. For validation test success, malformed input, unauthorized access, missing entities, and conflict cases. Never point automated tests at production MySQL.
- Queues and scheduling: use documented Laravel Rust facilities, and make job side effects idempotent. Design overlap prevention, retries, checkpointing, recovery after outages, and timezone handling deliberately. Confirm scheduler behavior on the installed release; do not assume missed runs are replayed.
- Frontend: preserve the actual project's selected UI stack and contracts. Do not assume Laravel PHP's Blade/Livewire support carries over.

## 4. Manufacturing MES and analytics rules (optional application context)

When developing a system such as MES-L Provision, apply the following additional constraints:

- Model units and identifiers explicitly: lot, line, area, machine, quantity, shift interval, defect count, inspection date, and process state. Use appropriate integer/decimal types for stored quantities and precision-sensitive data; define PPM denominator and rounding rules.
- Separate presentation, query orchestration, and domain calculations. Test shift boundaries, invalid lot transitions, duplicate inputs, zero denominators, missing measurements, and rounding.
- For multi-million-row MySQL datasets, prefer indexed selective queries, bounded date ranges, aggregation in the database, cursor/keyset pagination where suitable, and measured precomputation for dashboards. Do not collect the entire raw table into Rust memory.
- Prevent duplicate minute-scheduler work through durable uniqueness or leases/locks, idempotent writes, and transactional checkpoints. Test overlapping runs and recovery from a partially completed batch. Verify actual Laravel Rust scheduling behavior.
- Measure query time, response latency, memory, and throughput before claiming improvements. Compare debug versus release builds correctly. Optimize the bottleneck, not necessarily the Rust code.
- For an offline Windows 11/IIS deployment, preserve target/toolchain compatibility and build trusted artifacts on an approved build machine. Use existing offline dependency provisioning (for example, approved vendoring or cached dependencies) and report freshness limitations on security advisories. Do not install network tools or change IIS, firewall, or database settings without authorization.
- Never perform destructive migrations, data resets, live production tests, unauthorized deployments, or secrets disclosure as part of normal coding work.

## 5. Standard agent workflow and completion gates

### Fast local iteration

Choose commands from this list that match the actual project's packages, targets, and feature matrix. Use `--locked` where a committed lockfile is expected, and `--offline` only when dependencies and the necessary data are already provisioned.

```sh
rustc --version
cargo --version
cargo check --locked
cargo test --locked
```

Run tests for the changed module or package first, then full relevant checks.

### Pre-merge baseline

```sh
cargo fmt --all -- --check
cargo check --locked --workspace --all-targets
cargo clippy --locked --workspace --all-targets -- -D warnings
cargo test --locked --workspace
```

Adapt strict warning settings to existing CI. Add `--all-features` only if all features are compatible together; otherwise test documented feature combinations. For Nextest-enabled projects, use `cargo nextest run --workspace --locked` and keep `cargo test --workspace --doc --locked` for doctests.

When configured and relevant, include `cargo audit`, `cargo deny check`, targeted coverage, relevant end-to-end framework tests, frontend checks, and a release build (`cargo build --release --locked`).

For a new or offline environment, inspect availability before using third-party tools. Request approval for global tool installation or dependency changes; use pinned, trusted versions supported by the project. If a security database is stale or unavailable, report an incomplete audit rather than a pass.

### Completion checklist

- [ ] Confirm framework version, conventions, and relevant project agent instructions.
- [ ] Use appropriate ownership, type design, visibility, error handling, and input validation.
- [ ] Keep changes focused; review the diff and check for unintended public API, schema, or dependency changes.
- [ ] Remove newly introduced reachable placeholders, debug prints, and unnecessary panic paths.
- [ ] Pass required formatting, compilation, lint, and relevant unit/integration tests, or report exact blockers.
- [ ] Verify security checks and dependency policy where applicable; never weaken checks to hide failures.
- [ ] Confirm data integrity, authorization, scheduler recovery, and resource usage when relevant.
- [ ] Summarize what changed, design reasoning, files affected, checks actually run, unresolved issues, and any measured results.

## 6. Reference sources

Use the documentation corresponding to the actual installed versions. The links below are for verification, not instructions to install every optional tool.

- Video (23 chapter index): https://www.youtube.com/watch?v=53XYcpCgQWE
- Laravel Rust introduction: https://laravel.com/blog/introducing-laravel-for-rust
- Laravel Rust installation and framework overview: https://laravel.com/rust/docs/main/installation
- Laravel Rust requests: https://laravel.com/rust/docs/main/requests
- Laravel Rust validation: https://laravel.com/rust/docs/main/validation
- Laravel Rust testing: https://laravel.com/rust/docs/main/testing
- Laravel Rust scheduling: https://laravel.com/rust/docs/main/scheduling
- Standard library debugging and placeholders: https://doc.rust-lang.org/std/macro.dbg.html and https://doc.rust-lang.org/std/macro.todo.html
- Rust language and type design: https://doc.rust-lang.org/book/
- Cargo workspace reference: https://doc.rust-lang.org/cargo/reference/workspaces.html
- Rust must-use attribute: https://doc.rust-lang.org/std/attribute.must_use.html
- Clippy usage: https://doc.rust-lang.org/clippy/usage.html
- Rustup toolchain selection: https://rust-lang.github.io/rustup/overrides.html
- Cargo CI: https://doc.rust-lang.org/cargo/guide/continuous-integration.html
- Bacon jobs: https://dystroy.org/bacon/analyzers/
- Nextest: https://nexte.st/ and https://nexte.st/docs/integrations/test-coverage/
- RustSec audit tool: https://github.com/rustsec/rustsec/blob/main/cargo-audit/README.md
- Cargo-deny policy checks: https://embarkstudios.github.io/cargo-deny/checks/index.html
- Tarpaulin: https://github.com/xd009642/tarpaulin
- Cargo-chef: https://github.com/LukeMathWalker/cargo-chef
