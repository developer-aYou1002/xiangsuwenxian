// 16 格像素按钮，主体与高光分色。
const symbols = [
  ["M1 5h2V3h3v2h4V3h3v2h2v5h-3v4H4v-4H1Z", "M5 4h1v2h2v2H6v3H5zM4 10h8v1H4z"],
  [
    "M1 8h5v1H1zM2 3h4v4H2zM10 3h4v4h-4zM9 8h6v5H9zM1 9h6v4H1z",
    "M3 3h2v1H3zM10 9h2v2h-2z",
  ],
  ["M2 2h12v12H2z", "M4 2h1v12H4zM8 4h4v5H8z"],
  ["M1 11h2V8h2V5h2V2h2v3h2v3h2v3h2v3H1z", "M5 11h1V9h4v2h1v3H5z"],
  [
    "M2 6h2V4h3V2h2v2h3v2h2v1h2v1H0V7h2zM3 9h10v5H3z",
    "M6 10h4v4H6zM6 5h4v1H6z",
  ],
  ["M5 2h6v2h2v3h2v7H1V7h2V4h2z", "M2 8h12v1H2zM7 7h2v4H7zM6 3h4v2H6z"],
  [
    "M12 1h3v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H6V8h1V7h1V6h1V5h1V4h1V3h1zM2 12h3v3H2z",
    "M3 7h2v2h2v2h2v2H7v-2H5V9H3z",
  ],
  [
    "M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM10 13h3v-3h2v5h-5z",
    "M6 6h4v4H6z",
  ],
];
export function setupIcons() {
  document
    .querySelectorAll<HTMLButtonElement>(".extra button")
    .forEach((b, i) => {
      const [base, ink] = symbols[i];
      const color = [
        "#9aa6db",
        "#8addbc",
        "#e6bc78",
        "#90c4b4",
        "#f29e76",
        "#d7a767",
        "#81d8de",
        "#99c6bb",
      ][i];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${base}" fill="${color}"/><path d="${ink}" fill="${i === 3 || i === 4 ? "#122b2d" : "#fff0bb"}"/></svg>`;
      b.style.setProperty(
        "--icon",
        'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")',
      );
    });
}
