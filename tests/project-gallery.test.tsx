import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  DESKTOP_QUERY,
  type GalleryImage,
  type GalleryLabels,
  ProjectGallery,
  SLIDE_INTERVAL_MS,
} from "@/components/projects/ProjectGallery";

const labels: GalleryLabels = {
  region: "Screenshots",
  carousel: "carousel",
  slide: "slide",
  previous: "Previous image",
  next: "Next image",
  pause: "Pause slideshow",
  play: "Play slideshow",
  show: "Show image",
};

const images: GalleryImage[] = [1, 2, 3].map((n) => ({
  src: `/images/projects/demo/0${n}.png`,
  width: 1440,
  height: 900,
  alt: `Screen ${n}`,
  caption: `Caption ${n}`,
}));

function mockMedia({ desktop, reduced = false }: { desktop: boolean; reduced?: boolean }) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query === DESKTOP_QUERY ? desktop : reduced,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function activeIndex(container: HTMLElement) {
  return [...container.querySelectorAll("figure")].findIndex(
    (figure) => figure.dataset.active === "true",
  );
}

function renderGallery(list = images) {
  return render(<ProjectGallery lang="en" images={list} labels={labels} />);
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("renders every figure with its caption before hydration, the first one active", () => {
  const doc = new DOMParser().parseFromString(
    renderToStaticMarkup(<ProjectGallery lang="en" images={images} labels={labels} />),
    "text/html",
  );
  const figures = [...doc.querySelectorAll("figure")];
  expect(figures).toHaveLength(3);
  expect(figures.map((figure) => figure.dataset.active)).toEqual(["true", "false", "false"]);
  expect(figures.map((figure) => figure.querySelector("figcaption")?.textContent)).toEqual([
    "Caption 1",
    "Caption 2",
    "Caption 3",
  ]);
  expect(doc.querySelector("section")?.getAttribute("aria-label")).toBe("Screenshots");
  expect(doc.querySelectorAll("button[aria-label^='Show image']")).toHaveLength(3);
});

it("advances every 7 seconds on desktop and wraps to the first image", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  expect(screen.getByRole("region")).toHaveAttribute("aria-roledescription", "carousel");
  expect(activeIndex(container)).toBe(0);
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS - 1));
  expect(activeIndex(container)).toBe(0);
  act(() => vi.advanceTimersByTime(1));
  expect(activeIndex(container)).toBe(1);
  // Each slide arms its own timer after it renders, so step one interval at a time.
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS));
  expect(activeIndex(container)).toBe(2);
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS));
  expect(activeIndex(container)).toBe(0);
  expect(screen.getByText("1 / 3")).toBeInTheDocument();
});

it("stays a plain grid below the desktop breakpoint", () => {
  mockMedia({ desktop: false });
  const { container } = renderGallery();
  expect(screen.getByRole("region")).not.toHaveAttribute("aria-roledescription");
  expect(container.querySelector("figure")).not.toHaveAttribute("role");
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 3));
  expect(activeIndex(container)).toBe(0);
});

it("pauses and resumes with the rotation button", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 2));
  expect(activeIndex(container)).toBe(0);
  fireEvent.click(screen.getByRole("button", { name: "Play slideshow" }));
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS));
  expect(activeIndex(container)).toBe(1);
});

it("starts paused when the reader prefers reduced motion", () => {
  mockMedia({ desktop: true, reduced: true });
  const { container } = renderGallery();
  expect(screen.getByRole("button", { name: "Play slideshow" })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 2));
  expect(activeIndex(container)).toBe(0);
});

it("waits while the slide is hovered or focus is inside the gallery", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  const stage = container.querySelector("figure")?.parentElement as HTMLElement;
  fireEvent.mouseEnter(stage);
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 2));
  expect(activeIndex(container)).toBe(0);
  fireEvent.mouseLeave(stage);
  fireEvent.focus(screen.getByRole("button", { name: "Next image" }));
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 2));
  expect(activeIndex(container)).toBe(0);
  fireEvent.focus(screen.getByRole("button", { name: "Pause slideshow" }));
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS));
  expect(activeIndex(container)).toBe(1);
});

it("moves with the arrows, the thumbnails and the arrow keys", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
  expect(activeIndex(container)).toBe(2);
  fireEvent.click(screen.getByRole("button", { name: "Next image" }));
  expect(activeIndex(container)).toBe(0);
  fireEvent.click(screen.getByRole("button", { name: "Show image 2" }));
  expect(activeIndex(container)).toBe(1);
  expect(screen.getByRole("button", { name: "Show image 2" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  fireEvent.keyDown(screen.getByRole("region"), { key: "ArrowRight" });
  expect(activeIndex(container)).toBe(2);
  fireEvent.keyDown(screen.getByRole("region"), { key: "ArrowLeft" });
  expect(activeIndex(container)).toBe(1);
});

it("previews a thumbnail on mouse hover and holds still while the strip is hovered", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  const thumb = screen.getByRole("button", { name: "Show image 3" });
  const strip = thumb.parentElement as HTMLElement;
  fireEvent.pointerEnter(strip, { pointerType: "mouse" });
  fireEvent.pointerEnter(thumb, { pointerType: "mouse" });
  expect(activeIndex(container)).toBe(2);
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS * 2));
  expect(activeIndex(container)).toBe(2);
  fireEvent.pointerLeave(strip, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(SLIDE_INTERVAL_MS));
  expect(activeIndex(container)).toBe(0);
});

it("does not treat a touch on a thumbnail as a hover preview", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery();
  fireEvent.pointerEnter(screen.getByRole("button", { name: "Show image 3" }), {
    pointerType: "touch",
  });
  expect(activeIndex(container)).toBe(0);
});

it("shows no slideshow controls for a single image", () => {
  mockMedia({ desktop: true });
  const { container } = renderGallery(images.slice(0, 1));
  expect(screen.queryByRole("button", { name: "Next image" })).toBeNull();
  expect(screen.getByRole("region")).not.toHaveAttribute("aria-roledescription");
  // No project has a single image any more, so its stacked desktop layout is checked here.
  expect(container.querySelector("figure")?.className).not.toContain("lg:absolute");
});
