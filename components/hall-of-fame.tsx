"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GAMES, getGame } from "@/lib/games";
import { seededScores } from "@/lib/scores";
import { useUser } from "./user-provider";

const fmt = (n: number) => n.toLocaleString("en-US");

export function HallOfFame() {
  const { user } = useUser();
  const [tab, setTab] = useState(GAMES[0].id);
  const rows = useMemo(() => seededScores(tab.length * 23 + 7, 12), [tab]);
  const game = getGame(tab) ?? GAMES[0];

  const youRank = 8 + (tab.length % 4);
  const youScore = rows[5].score - 2400;

  const podium = [
    { cls: "silver", row: rows[1], num: "02" },
    { cls: "gold", row: rows[0], num: "01" },
    { cls: "bronze", row: rows[2], num: "03" },
  ];

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>HALL OF FAME</h1>
        <p className="pixel" style={{ fontSize: 10 }}>THE NAMES THAT NEVER FADE FROM THE SCREEN</p>
      </div>

      <div className="hall-tabs">
        {GAMES.map((g) => (
          <button key={g.id} className={"chip" + (tab === g.id ? " active" : "")} onClick={() => setTab(g.id)}>
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        {podium.map(({ cls, row, num }) => (
          <div key={cls} className={"podium-slot " + cls}>
            {cls === "gold" && (
              <div className="pixel" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.18em" }}>CHAMPION</div>
            )}
            <div className="rank-num" style={cls === "gold" ? { fontSize: 36, marginTop: 4 } : undefined}>{num}</div>
            <div className="name">{row.name}</div>
            <div className="score" style={cls === "gold" ? { fontSize: 20 } : undefined}>{fmt(row.score)}</div>
            <div className="date">{row.date}</div>
          </div>
        ))}
      </div>

      <div className="hall-table">
        <div className="th">
          <div>RANK</div>
          <div>PLAYER</div>
          <div>SCORE</div>
          <div>DATE</div>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.name + i}
            className={"tr" + (i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "")}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
            <div className="pl">{r.name}</div>
            <div className="sc">{fmt(r.score)}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
        {user && (
          <>
            <div className="tr you-label">▸ YOUR BEST IN {game.title}</div>
            <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
              <div className="rk" style={{ color: "var(--yellow)" }}>#{String(youRank).padStart(2, "0")}</div>
              <div className="pl" style={{ color: "var(--yellow)" }}>{user.name}</div>
              <div className="sc" style={{ color: "var(--yellow)", textShadow: "0 0 6px rgba(245,255,0,0.5)" }}>
                {fmt(youScore)}
              </div>
              <div className="dt">05/11/2026</div>
            </div>
          </>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 32 }}>
        <Link href="/" className="btn lg">BACK TO LIBRARY</Link>
      </div>
    </div>
  );
}
