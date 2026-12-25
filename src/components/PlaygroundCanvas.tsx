import { useEffect, useRef } from "react";
import { Bodies, Body, Composite, Engine, Events } from "matter-js";

import { addDragging } from "../lib/matter";
import type { PlaygroundItem } from "../types";

// Physics-driven pills. Each project is a real <a> positioned by a matter body,
// so it stays clickable and keyboard-reachable — the physics only moves it.
const WALL = 60;
const HALF_PI = Math.PI / 2;

// A capsule is symmetric under a half turn, so folding the angle into ±90°
// leaves the shape identical while the label never reads upside down — worst
// case it sits vertical.
const foldAngle = (angle: number) =>
  ((((angle + HALF_PI) % Math.PI) + Math.PI) % Math.PI) - HALF_PI;

export default function PlaygroundCanvas({ items }: { items: PlaygroundItem[] }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  // Set by the drag handler; a pill that moved shouldn't also navigate on click.
  const draggedRef = useRef(false);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const { clientWidth: width, clientHeight: height } = scene;
    const engine = Engine.create();
    engine.gravity.y = 0.6;

    // Measure each rendered pill so its body matches the text it carries.
    const pills = [...scene.querySelectorAll<HTMLElement>(".pg-pill")].map((el, i) => {
      const { offsetWidth: w, offsetHeight: h } = el;
      const body = Bodies.rectangle(
        40 + Math.random() * Math.max(width - 80, 1),
        -100 - i * 90,
        w,
        h,
        { restitution: 0.5, friction: 0.5, chamfer: { radius: h / 2 } },
      );
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.1);
      return { body, el, w, h };
    });

    const wall = (x: number, y: number, w: number, h: number) =>
      Bodies.rectangle(x, y, w, h, { isStatic: true });

    Composite.add(engine.world, [
      ...pills.map((pill) => pill.body),
      wall(width / 2, height + WALL / 2, width + 200, WALL),
      wall(-WALL / 2, height / 2, WALL, height * 4),
      wall(width + WALL / 2, height / 2, WALL, height * 4),
    ]);

    const drag = addDragging(engine, scene);
    let moved = 0;
    Events.on(drag, "mousemove", () => {
      if (drag.body) moved += 1;
    });
    Events.on(drag, "startdrag", () => {
      moved = 0;
      draggedRef.current = false;
    });
    Events.on(drag, "enddrag", () => {
      // A few frames of movement is a drag, not a click.
      draggedRef.current = moved > 3;
    });

    const paint = () => {
      for (const { body, el, w, h } of pills) {
        const { x, y } = body.position;
        el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${foldAngle(body.angle)}rad)`;
      }
    };

    // Own rAF loop rather than Matter's Runner — one place controls the
    // lifecycle, which keeps StrictMode's double-mount from leaving a dead engine.
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // Clamp so a backgrounded tab doesn't resume with one giant step.
      const delta = Math.min(Math.max(now - last, 0), 32);
      last = now;
      Engine.update(engine, delta);
      paint();
      frame = requestAnimationFrame(tick);
    };

    paint();

    // Only simulate while on screen — the pills drop in when scrolled to.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    observer.observe(scene);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, [items]);

  return (
    <div ref={sceneRef} className="pg-scene">
      {items.map(({ name, url }) => (
        <a
          key={name}
          className="pg-pill"
          draggable={false}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (draggedRef.current) e.preventDefault();
          }}
        >
          {name}
        </a>
      ))}
    </div>
  );
}
