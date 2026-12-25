import { useEffect, useState } from "react";
import { getVisitorCity } from "../services/geo";

const greetings = [
  (city: string) => `Someone in ${city} stopped by.`,
  (city: string) => `A stranger from ${city} was here.`,
  (city: string) => `Someone from ${city} found their way here.`,
  (city: string) => `Internet brought someone from ${city}.`,
  (city: string) => `Visiting from ${city}? Cool.`,
];

export default function VisitorLocation() {
  const [city, setCity] = useState<string | null>(null);
  const [greet] = useState(() => greetings[Math.floor(Math.random() * greetings.length)]);

  useEffect(() => {
    void getVisitorCity().then(setCity);
  }, []);

  if (!city) return null;

  return (
    <p style={{ fontSize: "0.78rem", color: "var(--body-color-highlighted)", fontWeight: 400, margin: 0 }}>
      {greet?.(city)}
    </p>
  );
}
