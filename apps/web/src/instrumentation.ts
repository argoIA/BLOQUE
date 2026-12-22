export function register() {
  if (process.env.NODE_ENV !== "development" || process.env.NEXT_RUNTIME !== "nodejs") return;

  console.log(
    [
      "",
      "  Web          http://localhost:4000",
      "  Components   http://localhost:4000/dev",
      "  Local inbox  http://127.0.0.1:54324  (login codes arrive here)",
      "",
    ].join("\n"),
  );
}
