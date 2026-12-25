import { Composite, Mouse, MouseConstraint, type Engine } from "matter-js";

/** Lets the pointer grab bodies in `engine`, without capturing page scroll. */
export function addDragging(engine: Engine, element: HTMLElement) {
  const mouse = Mouse.create(element);
  // Missing from @types/matter-js. Left attached, it swallows the wheel.
  const { mousewheel } = mouse as Mouse & { mousewheel: (e: Event) => void };
  element.removeEventListener("wheel", mousewheel);

  const constraint = MouseConstraint.create(engine, {
    mouse,
    constraint: { stiffness: 0.2, render: { visible: false } },
  });
  Composite.add(engine.world, constraint);
  return constraint;
}
