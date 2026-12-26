"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/skyt";
import type { Play } from "@/content/play";
import { cx, vars } from "@/lib/cx";
import { useSeen } from "./useSeen";

const MOST = 6;
type File = { id: number; name: string; sent: number };

/** xDrives: a file is saved at once, and the upload stops and carries on together with the network. */
export function DriveDemo({ t }: { t: Play["xdrives"] }) {
  const [el, seen] = useSeen<HTMLDivElement>();
  const [online, setOnline] = useState(true);
  const [files, setFiles] = useState<File[]>([{ id: 0, name: t.files[0], sent: 0.12 }, { id: 1, name: t.files[1], sent: 0 }]);
  const busy = files.some((f) => f.sent < 1);

  useEffect(() => {
    if (!seen || !online || !busy) return;
    const id = window.setInterval(() => {
      setFiles((all) => {
        const at = all.findIndex((f) => f.sent < 1);
        return all.map((f, i) => (i === at ? { ...f, sent: Math.min(1, f.sent + 0.022) } : f));
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [seen, online, busy]);

  // A new file makes room by letting go of the oldest one that is already on the server, never of one that waits.
  const full = files.filter((f) => f.sent < 1).length >= MOST;
  const save = () =>
    setFiles((all) => {
      const id = all[all.length - 1].id + 1, old = all.length >= 4 ? all.find((f) => f.sent >= 1) : undefined;
      return [...all.filter((f) => f !== old), { id, name: t.files[id % t.files.length], sent: 0 }];
    });
  const now = files.find((f) => f.sent < 1);

  return (
    <div ref={el} className={cx("dd", !online && "is-cut", busy && online && "is-busy")}>
      <div className="dd__side">
        <p className="dd__name">{t.here}</p>
        <ul className="dd__files">
          {files.map((f) => (
            <li key={f.id} style={vars({ "--sent": f.sent })}>
              <b>{f.name}</b>
              <span>{f.sent >= 1 ? t.sent : f === now && online ? t.sending : online ? "" : t.wait}</span>
              <i />
            </li>
          ))}
        </ul>
      </div>
      <div className="dd__cable" aria-hidden="true">
        <span /> <i /> <i /> <i /> <span />
      </div>
      <div className="dd__side dd__side--far">
        <p className="dd__name">{t.there}</p>
        <ul className="dd__rack" aria-hidden="true">
          {Array.from({ length: Math.max(4, files.length) }, (_, i) => (
            <li key={i} className={cx((files[i]?.sent ?? 0) >= 1 && "is-full")} />
          ))}
        </ul>
      </div>
      <p className="demo__say" aria-live="polite">
        {!online ? t.off : busy ? t.busy : t.all}
      </p>
      <div className="demo__keys">
        <Button onClick={save} disabled={full}>{t.save}</Button>
        <Button variant="quiet" onClick={() => setOnline(!online)}>
          {online ? t.cut : t.plug}
        </Button>
      </div>
    </div>
  );
}
