import React, { act } from "react";
import { createRoot } from "react-dom/client";
import KnowledgeGraph from "./KnowledgeGraph";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({ useNavigate: () => mockNavigate }), { virtual: true });

jest.mock("react-force-graph-2d", () => {
  const React = require("react");
  return React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({
      d3Force: () => ({ strength: jest.fn(), distance: jest.fn() }),
      d3ReheatSimulation: jest.fn(),
      centerAt: jest.fn(),
      zoom: () => 1,
      zoomToFit: jest.fn()
    }));
    return React.createElement("button", {
      type: "button",
      "data-testid": "graph",
      "data-height": props.height,
      onClick: () => props.onNodeClick(props.graphData.nodes.find(node => node.id === "ey"))
    }, "Select EY");
  });
});

describe("knowledge graph details", () => {
  let container;
  let root;
  let originalResizeObserver;
  let originalScrollIntoView;
  let originalWidth;
  let originalHeight;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    jest.useFakeTimers();
    originalResizeObserver = global.ResizeObserver;
    originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    originalWidth = window.innerWidth;
    originalHeight = window.innerHeight;
    window.innerWidth = 1280;
    window.innerHeight = 768;
    global.ResizeObserver = class {
      constructor(callback) { this.callback = callback; }
      observe() { this.callback([{ contentRect: { width: 800 } }]); }
      disconnect() {}
    };
    HTMLElement.prototype.scrollIntoView = jest.fn();
    jest.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      return this.tagName === "ASIDE" ? { top: 650, bottom: 900 } : { top: 0, bottom: 0 };
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    act(() => {
      root = createRoot(container);
      root.render(<KnowledgeGraph />);
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    jest.restoreAllMocks();
    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    global.ResizeObserver = originalResizeObserver;
    window.innerWidth = originalWidth;
    window.innerHeight = originalHeight;
    jest.useRealTimers();
  });

  test("places details immediately below the graph and reveals them on repeated selections", () => {
    const graph = container.querySelector('[data-testid="graph"]');
    act(() => graph.click());
    const details = container.querySelector("aside");

    expect(details.previousElementSibling.contains(graph)).toBe(true);
    expect(details.querySelector("h3").textContent).toBe("EY");
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(1);

    act(() => graph.click());
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(2);
  });

  test("resizes the graph when the viewport becomes smaller", () => {
    const graph = container.querySelector('[data-testid="graph"]');
    const desktopHeight = Number(graph.dataset.height);
    window.innerWidth = 390;
    window.innerHeight = 667;

    act(() => window.dispatchEvent(new Event("resize")));

    expect(Number(graph.dataset.height)).toBeLessThan(desktopHeight);
    expect(Number(graph.dataset.height)).toBeLessThan(window.innerHeight);
  });

  test("places Back in the upper card and returns to the previous page", () => {
    const header = container.querySelector("main section");
    const button = Array.from(header.querySelectorAll("button")).find(item => item.textContent.includes("Back"));

    expect(button).toBeDefined();
    act(() => button.click());
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});
