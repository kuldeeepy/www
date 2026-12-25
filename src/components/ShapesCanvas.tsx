import { useEffect, useRef } from "react";
import {
  Bodies, Body, Common, Composite, Engine, Events, Query, Render, Runner,
  type IBodyRenderOptions, type IEventCollision,
} from "matter-js";

import { addDragging } from "../lib/matter";
import { getTheme } from "../lib/theme";

const HEIGHT = 480;
const INITIAL_COUNT = 20;
const CLICK_COUNT = 6;
const POP_MS = 150;
// Shapes fade out between these heights, so none is cut off by the canvas top.
const FADE_START = 180;
const FADE_END = 50;

const { random } = Common;
const randomInt = (min: number, max: number) => Math.floor(random(min, max));

/** Stroke colour for a shape at height `y`: ink for the theme, faded near the top. */
function strokeAt(y: number) {
  const opacity = Math.min(1, Math.max(0, (y - FADE_END) / (FADE_START - FADE_END)));
  return `rgba(${getTheme() === "light" ? "0,0,0" : "255,255,255"},${opacity})`;
}

const outline = (y: number): IBodyRenderOptions => ({
  fillStyle: "transparent",
  strokeStyle: strokeAt(y),
  lineWidth: 2,
});

function randomShape(x: number, y: number) {
  const options = { render: outline(y) };
  switch (randomInt(0, 4)) {
    case 0: return Bodies.circle(x, y, random(15, 25), options);
    case 1: return Bodies.rectangle(x, y, random(20, 35), random(20, 35), options);
    case 2: return Bodies.polygon(x, y, 3, random(18, 28), options);
    default: return Bodies.polygon(x, y, 6, random(15, 22), options);
  }
}

/** A tiny shape thrown upwards from a click; it pops to full size as it flies. */
function clickShape(x: number, y: number) {
  const options = { render: outline(y) };
  const make = () => {
    switch (randomInt(0, 4)) {
      case 0: return Bodies.circle(x, y, 5, options);
      case 1: return Bodies.rectangle(x, y, 8, 8, options);
      case 2: return Bodies.polygon(x, y, 3, 6, options);
      default: return Bodies.polygon(x, y, 6, 5, options);
    }
  };
  const body = make();
  const angle = random(-Math.PI * 0.9, -Math.PI * 0.1);
  const speed = random(2, 5);
  Body.setVelocity(body, { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed });
  return body;
}

function easeOutBack(x: number) {
  const overshoot = 1.70158;
  return 1 + (overshoot + 1) * (x - 1) ** 3 + overshoot * (x - 1) ** 2;
}

/** Calls `onTilt` as the device tilts; returns a function that stops it. */
function listenForTilt(onTilt: (e: DeviceOrientationEvent) => void) {
  let stopped = false;
  const listen = () => {
    if (!stopped) window.addEventListener("deviceorientation", onTilt);
  };

  // iOS only: other browsers send the event without asking.
  const ios = window.DeviceOrientationEvent as
    | { requestPermission?: () => Promise<PermissionState> }
    | undefined;
  if (typeof ios?.requestPermission === "function") {
    ios.requestPermission().then(
      (permission) => permission === "granted" && listen(),
      () => {},
    );
  } else {
    listen();
  }

  return () => {
    stopped = true;
    window.removeEventListener("deviceorientation", onTilt);
  };
}

type Pop = { body: Body; startTime: number; targetScale: number; currentScale: number };

function startShapes(container: HTMLElement) {
  const width = window.innerWidth;
  const engine = Engine.create();
  const { world } = engine;
  const render = Render.create({
    element: container,
    engine,
    options: {
      width,
      height: HEIGHT,
      wireframes: false,
      background: "transparent",
      pixelRatio: window.devicePixelRatio || 1,
    },
  });
  const { canvas } = render;
  render.mouse = addDragging(engine, canvas).mouse;

  const ground = Bodies.rectangle(width / 2, HEIGHT + 25, width * 3, 50, {
    isStatic: true,
    render: { visible: false },
  });
  // Catches anything squeezed through the ground, so it can be thrown away.
  const sensor = Bodies.rectangle(width / 2, HEIGHT + 100, width * 3, 50, {
    isSensor: true,
    isStatic: true,
    render: { visible: false },
  });
  Composite.add(world, [ground, sensor]);

  let shapes = Array.from({ length: INITIAL_COUNT }, () =>
    randomShape(width / 2 + random(-120, 120), random(HEIGHT - 150, HEIGHT - 50)),
  );
  Composite.add(world, shapes);

  Events.on(engine, "collisionStart", ({ pairs }: IEventCollision<Engine>) => {
    for (const { bodyA, bodyB } of pairs) {
      if (bodyA !== sensor && bodyB !== sensor) continue;
      const fallen = bodyA === sensor ? bodyB : bodyA;
      Composite.remove(world, fallen);
      shapes = shapes.filter((shape) => shape !== fallen);
    }
  });

  let pops: Pop[] = [];
  Events.on(engine, "afterUpdate", () => {
    pops = pops.filter((pop) => {
      const progress = (Date.now() - pop.startTime) / POP_MS;
      if (progress >= 1) return false;
      const scale = 1 + (pop.targetScale - 1) * easeOutBack(progress);
      Body.scale(pop.body, scale / pop.currentScale, scale / pop.currentScale);
      pop.currentScale = scale;
      return true;
    });
    for (const { render: style, position } of shapes) style.strokeStyle = strokeAt(position.y);
  });

  const spawnAt = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
    const { left, top } = canvas.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;
    if (Query.point(shapes, { x, y }).length > 0) return; // that's a grab, not a click

    const spawned = Array.from({ length: randomInt(CLICK_COUNT, CLICK_COUNT + 2) }, () =>
      clickShape(x, y),
    );
    shapes.push(...spawned);
    pops.push(
      ...spawned.map((body) => ({
        body,
        startTime: Date.now(),
        targetScale: random(2.5, 4),
        currentScale: 1,
      })),
    );
    Composite.add(world, spawned);
  };
  const onTouchEnd = (e: TouchEvent) => {
    const touch = e.changedTouches[0];
    if (touch && e.touches.length <= 1) spawnAt(touch);
  };
  canvas.addEventListener("click", spawnAt);
  canvas.addEventListener("touchend", onTouchEnd);

  const stopTilt = listenForTilt(({ beta, gamma }) => {
    if (beta == null || gamma == null) return;
    engine.gravity.x = (gamma / 90) * 2;
    engine.gravity.y = Math.max(0.5, Math.min(2, (beta / 90) * 2));
  });

  // Physics and drawing only run while visible; the observer's first callback
  // starts them, so a canvas below the fold costs nothing during page load.
  const runner = Runner.create();
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        Render.run(render);
        Runner.run(runner, engine);
      } else {
        Render.stop(render);
        Runner.stop(runner);
      }
    },
    { threshold: 0.1 },
  );
  observer.observe(container);

  return () => {
    observer.disconnect();
    stopTilt();
    Render.stop(render);
    Runner.stop(runner);
    canvas.remove();
    Engine.clear(engine);
  };
}

export default function ShapesCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) return startShapes(containerRef.current);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ height: HEIGHT, width: "100%", touchAction: "pan-y" }}
      aria-hidden="true"
    />
  );
}
