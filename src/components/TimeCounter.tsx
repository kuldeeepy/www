import { useEffect, useState } from "react";

const istTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour12: true,
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

export default function TimeCounter() {
  const [time, setTime] = useState(() => istTime.format());

  useEffect(() => {
    const id = setInterval(() => setTime(istTime.format()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="header-time">
      <span className="header-live" aria-hidden="true" />
      {time} IST
    </span>
  );
}
