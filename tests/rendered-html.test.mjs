import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the branded home page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /DataPillars/);
  assert.match(html, /From fragmented data to/);
  assert.match(html, /Start with clarity/);
  assert.match(html, /Data Foundation/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("server-renders the core public routes", async () => {
  for (const pathname of ["/services", "/assessment", "/work", "/about", "/contact"]) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    const html = await response.text();
    assert.match(html, /DataPillars/, pathname);
  }
});

test("serves portfolio and founder images directly without an image proxy", async () => {
  const workResponse = await render("/work");
  const workHtml = await workResponse.text();
  assert.match(workHtml, /src="\/work\/airline-analytics\.webp"/);
  assert.doesNotMatch(workHtml, /\/_vinext\/image|\/_next\/image/);

  const aboutResponse = await render("/about");
  const aboutHtml = await aboutResponse.text();
  assert.match(aboutHtml, /src="\/team\/mohamed-abdo-v2\.webp"/);
  assert.doesNotMatch(aboutHtml, /\/_vinext\/image|\/_next\/image/);
});

test("renders recognised direct-contact icons instead of the WA abbreviation", async () => {
  const response = await render();
  const html = await response.text();
  assert.match(html, /aria-label="Message DataPillars on WhatsApp"/);
  assert.doesNotMatch(html, />WA<\/span>/);
});

test("features the three new previews and excludes retired dashboards from the release", async () => {
  const previews = [
    ["Financial Planner", "financial-planner.webp"],
    ["Financial Reporting", "financial-reporting.webp"],
    ["Production Intelligence", "production-intelligence.webp"],
  ];
  for (const pathname of ["/", "/work"]) {
    const html = await (await render(pathname)).text();
    assert.doesNotMatch(html, /portfolio performance monitoring|executive financial reporting|executive-reporting|performance-monitoring/i);
    for (const [title, file] of previews) {
      assert.ok(html.includes(title), title);
      assert.ok(html.includes(`src="/work/${file}"`), file);
      assert.ok(existsSync(new URL(`../dist/client/work/${file}`, import.meta.url)), file);
    }
  }
  for (const file of ["executive-reporting.png", "executive-reporting.webp", "performance-monitoring.jpg", "performance-monitoring.webp"]) {
    assert.equal(existsSync(new URL(`../dist/client/work/${file}`, import.meta.url)), false, file);
  }
});

test("renders the sanitised, extensible portfolio in the intended order", async () => {
  const response = await render("/work");
  const html = await response.text();
  assert.doesNotMatch(html, /Operational airline analytics/);
  assert.match(html, /previews use sample data/);
  assert.match(html, /Data products &amp; applications/);
  assert.match(html, /Data quality tools &amp; reports/);
  const titles = Array.from(html.matchAll(/<h2>([^<]+)<\/h2>/g), match => match[1]);
  assert.deepEqual(titles.slice(0, 6), [
    "Financial Planner", "Financial Reporting", "Production Intelligence",
    "Interactive sales performance", "Purpose-built data model", "Operational analytics",
  ]);
});

test("renders the company LinkedIn link with its recognised icon", async () => {
  const response = await render();
  const html = await response.text();
  assert.match(html, /class="social-link"[^>]*href="https:\/\/www\.linkedin\.com\/company\/104334551\/"/);
  assert.match(html, /Company LinkedIn/);
});

test("uses Mohamed Abdo's canonical LinkedIn profile everywhere", async () => {
  const aboutResponse = await render("/about");
  const aboutHtml = await aboutResponse.text();
  assert.match(aboutHtml, /https:\/\/www\.linkedin\.com\/in\/mohamedabdoahmed\//);
  assert.doesNotMatch(aboutHtml, /mohamed-abdo-21a3b5144/);

  const homeResponse = await render();
  const homeHtml = await homeResponse.text();
  assert.match(homeHtml, /https:\/\/www\.linkedin\.com\/in\/mohamedabdoahmed\//);
  assert.doesNotMatch(homeHtml, /mohamed-abdo-21a3b5144/);
});
