import type { ComparisonRow, StudyTrack } from "@/Types/Portfolio";

export const STUDY_TRACKS: StudyTrack[] = [
  {
    id: "go",
    name: "Go (Golang)",
    tagline:
      "Compiled backend services, concurrency primitives, and single-binary CLIs",
    tone: "navy",
    why: "Most of my backend work so far has been in Node.js, Bun, Python (FastAPI/Django), Laravel, and .NET. Go fills the gap when I want fast compile times, predictable memory usage, a strong standard library (net/http, encoding/json, context), and single static binaries without a runtime VM.",
    focusAreas: [
      "Goroutines, channels, select, and sync primitives (WaitGroup, Mutex, errgroup)",
      "Context cancellation, deadlines, and graceful HTTP server shutdown",
      "Implicit interfaces, struct composition, and explicit error wrapping (errors.Is / errors.As)",
      "Standard library net/http routing, middleware patterns, and database/sql with PostgreSQL",
      "Testing with testing, table-driven tests, benchmarks (-bench), and race detector (-race)",
    ],
    buildTargets: [
      "Concurrent HTTP health checker & latency profiler CLI",
      "REST + WebSocket API service backed by PostgreSQL & Docker",
      "Background job worker pool with graceful shutdown and retry queues",
    ],
    resources: [
      { label: "A Tour of Go", url: "https://go.dev/tour/" },
      { label: "Effective Go", url: "https://go.dev/doc/effective_go" },
      { label: "Go by Example", url: "https://gobyexample.com/" },
    ],
  },
  {
    id: "rust",
    name: "Rust",
    tagline:
      "Memory safety without a garbage collector, zero-cost abstractions, and systems tooling",
    tone: "brown",
    why: "Coming from C++, C#, and TypeScript, I want to learn how Rust guarantees memory and thread safety at compile time instead of relying on a garbage collector or manual free(). It is also directly relevant to modern dev tooling, WebAssembly, and high-throughput CLI/backend engines.",
    focusAreas: [
      "Ownership, move semantics, borrowing (&T / &mut T), and explicit lifetimes",
      "Enums, pattern matching, Option<T>, Result<T, E>, and error propagation (?)",
      "Traits, generics, iterators, and Cargo workspaces/crates",
      "Async Rust with Tokio, HTTP services with Axum, and serialization with Serde",
      "Profiling memory layout, stack vs. heap allocation (Box, Rc, Arc), and FFI/WASM basics",
    ],
    buildTargets: [
      "Fast local file/log search CLI using clap and parallel directory traversal",
      "Axum + SQLx JSON API benchmarked side-by-side against Go and Bun",
      "Small WebAssembly module compiled with wasm-pack and called from Next.js",
    ],
    resources: [
      {
        label: "The Rust Programming Language",
        url: "https://doc.rust-lang.org/book/",
      },
      {
        label: "Rust by Example",
        url: "https://doc.rust-lang.org/rust-by-example/",
      },
      {
        label: "Rustlings Exercises",
        url: "https://github.com/rust-lang/rustlings",
      },
    ],
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    dimension: "Memory Model",
    go: "Garbage collected (low-latency concurrent GC)",
    rust: "Compile-time ownership & borrow checker (no GC)",
  },
  {
    dimension: "Concurrency",
    go: "Goroutines + channels built into the language runtime",
    rust: "Send/Sync type-level thread safety + async/await (Tokio)",
  },
  {
    dimension: "Error Handling",
    go: "Multiple return values (value, err) with explicit checks",
    rust: "Algebraic Result<T, E> enum with ? propagation",
  },
  {
    dimension: "Where I'll Use It",
    go: "Networked APIs, microservices, DevOps CLIs, worker pools",
    rust: "Performance-critical CLIs, parsers, WASM modules, systems code",
  },
];
