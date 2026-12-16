import { render, screen, within } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test } from "vitest"
import Home from "@/app/(home)/page"
import { WidthStage } from "@/components/landing/width-stage"
import { SAMPLE, kb } from "@/lib/site"

test("an agent can find every control by name", () => {
  const agent = createAgent()
  render(<Home />)

  const components = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more")
  expect(components.length).toBeGreaterThan(0)
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
})

test("the page has one h1 and every section is named", () => {
  render(<Home />)
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  for (const name of ["Original first, then the copies", "Your bucket, your keys", "One request", "Rupa is Indonesian for form"]) {
    expect(screen.getByRole("region", { name })).toBeTruthy()
  }
})

test("the header and footer link to the docs, the changelog and GitHub", () => {
  render(<Home />)
  const header = within(screen.getByRole("navigation", { name: "Main" }))
  expect(header.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/docs", "https://github.com/zakiego/rupa"])

  const footer = within(screen.getByRole("contentinfo"))
  expect(footer.getByRole("link", { name: "Zakiego" }).getAttribute("href")).toBe("https://zakiego.com")
  const nav = within(footer.getByRole("navigation", { name: "Footer" }))
  expect(nav.getAllByRole("link").map((a) => a.textContent)).toEqual(["Docs", "Changelog", "GitHub ↗"])
})

test("the closing section offers the docs and self-hosting", () => {
  render(<Home />)
  const closing = within(screen.getByRole("region", { name: "Rupa is Indonesian for form" }))
  expect(closing.getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
    ["Read the docs", "/docs"],
    ["Host it yourself", "/docs/self-hosting"],
  ])
})

test("every middle section links to the docs page that explains it", () => {
  render(<Home />)
  const links = [
    ["Original first, then the copies", "/docs/serving"],
    ["Your bucket, your keys", "/docs/configuration"],
    ["One request", "/docs/api"],
  ]
  for (const [name, href] of links) {
    const section = within(screen.getByRole("region", { name }))
    expect(section.getAllByRole("link").map((a) => a.getAttribute("href"))).toContain(href)
  }
})

test("copy has no em dashes and no trailing period on headings", () => {
  const { container } = render(<Home />)
  expect(container.textContent).not.toContain("\u2014")
  for (const heading of screen.getAllByRole("heading")) {
    expect(heading.textContent?.trim().endsWith(".")).toBe(false)
  }
})

test("the width row shows the original and every copy with its real size", () => {
  const { container } = render(<WidthStage />)
  expect(container.textContent).toContain(kb(SAMPLE.original.bytes))
  for (const c of SAMPLE.copies) {
    expect(container.textContent).toContain(`${c.width} px`)
    expect(container.textContent).toContain(kb(c.bytes))
  }
})

test("every copy is smaller than the original", () => {
  for (const c of SAMPLE.copies) expect(c.bytes).toBeLessThan(SAMPLE.original.bytes)
})

test("sizes read as KB with one decimal under 10", () => {
  expect(kb(511)).toBe("0.5 KB")
  expect(kb(11_664)).toBe("11 KB")
  expect(kb(466_676)).toBe("456 KB")
})
