import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { polls, type Poll } from "@/data/polls";
import { castVote, loadVotes, myVoterKey, PollsNotSetUp, type PollVote } from "@/lib/polls";

const MAX_OPTIONS = 12;
const MAX_OPTION_LENGTH = 40;
const GAP = 8;

const PASTELS = [
  { bg: "#ffe3ef", border: "#f7b6d2" },
  { bg: "#e6f4ff", border: "#b5d8f7" },
  { bg: "#eafbe7", border: "#b9e6b0" },
  { bg: "#fff5d6", border: "#f5dc8a" },
  { bg: "#ece2ff", border: "#c9b4f5" },
  { bg: "#ffe9dc", border: "#f7c3a3" },
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const has = (list: string[], x: string) => list.some((y) => same(x, y));

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const Shell = ({ children }: { children: React.ReactNode }) => (
  <div className="polls min-h-screen px-4 py-8 sm:py-12" style={{ background: "linear-gradient(160deg, #fde8f3 0%, #efe3f5 50%, #e3f0fb 100%)", color: "#5a3a5e" }}>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap');
      .polls { font-family: 'Quicksand', 'Nunito', system-ui, sans-serif; }
      .polls .bubble { border: 3px solid; border-radius: 1.75rem; }
      .polls .pill { border-radius: 999px; border: 3px solid; font-weight: 700; padding: 0.5rem 1.1rem; transition: transform 0.1s; }
      .polls .pill:active { transform: translateY(2px); }
      .polls .pill:disabled { opacity: 0.5; }
      .polls input { border-radius: 999px; border: 3px solid #f7b6d2; background: white; padding: 0.45rem 1rem; min-width: 0; outline: none; }
      .polls input:focus { border-color: #c9b4f5; }
    `}</style>
    <div className="max-w-xl mx-auto space-y-5">{children}</div>
  </div>
);

const PollList = () => (
  <Shell>
    <header className="text-center space-y-1">
      <h1 className="text-3xl font-bold">📊 polls</h1>
    </header>
    <ul className="space-y-4">
      {polls.map((p, i) => {
        const pastel = PASTELS[i % PASTELS.length];
        return (
          <li key={p.id}>
            <Link to={`/polls/${p.id}`} className="bubble block p-4 sm:p-5 font-bold text-lg" style={{ background: pastel.bg, borderColor: pastel.border, boxShadow: `0 6px 0 ${pastel.border}` }}>
              {p.title} <span aria-hidden>→</span>
            </Link>
          </li>
        );
      })}
    </ul>
    <p className="text-center text-sm">
      <Link to="/" className="underline">← back to the desktop</Link>
    </p>
  </Shell>
);

// first place on every ballot is worth as many points as there are options;
// options a ballot leaves out get nothing from it
const tally = (votes: PollVote[], known: string[]) => {
  const names = [...known];
  for (const v of votes) for (const o of v.ranking) if (!has(names, o)) names.push(o);
  const rows = names.map((name) => ({ name, points: 0, places: 0, ballots: 0 }));
  for (const v of votes) {
    v.ranking.forEach((o, i) => {
      const row = rows.find((r) => same(r.name, o));
      if (!row) return;
      row.points += names.length - i;
      row.places += i + 1;
      row.ballots += 1;
    });
  }
  return rows.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
};

const PollPage = ({ poll }: { poll: Poll }) => {
  const [order, setOrder] = useState<string[]>(poll.options);
  const [votes, setVotes] = useState<PollVote[] | null>(null);
  const [own, setOwn] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState<"" | "setup" | "offline">("");
  const [showResults, setShowResults] = useState(false);
  const [copied, setCopied] = useState(false);
  const [drag, setDrag] = useState<{ from: number; dy: number; step: number } | null>(null);
  const startY = useRef(0);
  const touched = useRef(false);
  const listRef = useRef<HTMLUListElement>(null);

  const refresh = async () => {
    try {
      const [loaded, key] = await Promise.all([loadVotes(poll.id), myVoterKey()]);
      setVotes(loaded);
      setProblem("");
      return { loaded, key };
    } catch (e) {
      setProblem(e instanceof PollsNotSetUp ? "setup" : "offline");
      return null;
    }
  };

  // start from this browser's earlier vote if there is one, and offer the
  // options other people added
  useEffect(() => {
    let alive = true;
    refresh().then((r) => {
      if (!alive || !r || touched.current) return;
      const mine = r.loaded.find((v) => v.voter_key === r.key);
      let next = mine ? [...mine.ranking] : [...poll.options];
      for (const v of r.loaded) for (const o of v.ranking) if (!has(next, o) && next.length < MAX_OPTIONS) next.push(o);
      setOrder(next);
      if (mine) setStatus("sent");
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poll.id]);

  const change = (next: string[]) => {
    touched.current = true;
    setOrder(next);
    if (status === "sent") setStatus("idle");
  };

  const target = drag ? Math.max(0, Math.min(order.length - 1, drag.from + Math.round(drag.dy / drag.step))) : -1;

  const onPointerDown = (e: React.PointerEvent<HTMLLIElement>, i: number) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    setDrag({ from: i, dy: 0, step: e.currentTarget.offsetHeight + GAP });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag) setDrag({ ...drag, dy: e.clientY - startY.current });
  };
  const endDrag = () => {
    if (!drag) return;
    if (target !== drag.from) change(move(order, drag.from, target));
    setDrag(null);
  };

  const addOwn = () => {
    const text = own.trim().slice(0, MAX_OPTION_LENGTH);
    if (!text || has(order, text) || order.length >= MAX_OPTIONS) return;
    change([...order, text]);
    setOwn("");
  };

  const send = async () => {
    setStatus("sending");
    try {
      await castVote(poll.id, "", order);
      await refresh();
      setStatus("sent");
      setShowResults(true);
    } catch (e) {
      setProblem(e instanceof PollsNotSetUp ? "setup" : "offline");
      setStatus("idle");
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/polls/${poll.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("copy this link", url);
    }
  };

  const results = useMemo(() => tally(votes ?? [], poll.options), [votes, poll.options]);
  const top = Math.max(1, ...results.map((r) => r.points));

  return (
    <Shell>
      <p className="text-sm">
        <Link to="/polls" className="underline">← all polls</Link>
      </p>

      <section className="bubble p-4 sm:p-6 space-y-4" style={{ background: "#fff6fb", borderColor: "#f7b6d2", boxShadow: "0 6px 0 #f7b6d2" }}>
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">{poll.title}</h1>
        </header>

        <ul ref={listRef} className="select-none" style={{ display: "grid", gap: GAP }}>
          {order.map((option, i) => {
            const pastel = PASTELS[i % PASTELS.length];
            const dragging = drag?.from === i;
            let shift = 0;
            if (drag && !dragging) {
              if (drag.from < i && i <= target) shift = -drag.step;
              if (target <= i && i < drag.from) shift = drag.step;
            }
            const custom = !has(poll.options, option);
            return (
              <li
                key={option}
                onPointerDown={(e) => onPointerDown(e, i)}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="bubble flex items-center gap-2 px-3 py-2 font-bold"
                style={{
                  background: pastel.bg,
                  borderColor: pastel.border,
                  touchAction: "none",
                  cursor: dragging ? "grabbing" : "grab",
                  position: "relative",
                  zIndex: dragging ? 2 : 1,
                  transform: `translateY(${dragging ? drag.dy : shift}px)${dragging ? " scale(1.03) rotate(-1deg)" : ""}`,
                  transition: drag && !dragging ? "transform 0.15s" : "none",
                  boxShadow: dragging ? "0 10px 18px rgba(160, 48, 107, 0.25)" : `0 3px 0 ${pastel.border}`,
                }}
              >
                <span className="w-7 text-center" style={{ color: "#a0306b" }}>{i + 1}.</span>
                <span className="flex-1 break-words">{option}</span>
                <button type="button" aria-label={`move ${option} up`} disabled={i === 0} onClick={() => change(move(order, i, i - 1))} className="px-1 disabled:opacity-30">▲</button>
                <button type="button" aria-label={`move ${option} down`} disabled={i === order.length - 1} onClick={() => change(move(order, i, i + 1))} className="px-1 disabled:opacity-30">▼</button>
                {custom && (
                  <button type="button" aria-label={`remove ${option}`} onClick={() => change(order.filter((o) => o !== option))} className="px-1">✕</button>
                )}
                <span aria-hidden className="opacity-40">⠿</span>
              </li>
            );
          })}
        </ul>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addOwn();
          }}
        >
          <input className="flex-1" value={own} maxLength={MAX_OPTION_LENGTH} onChange={(e) => setOwn(e.target.value)} placeholder="add your own…" aria-label="add your own option" />
          <button type="submit" className="pill" disabled={!own.trim() || order.length >= MAX_OPTIONS} style={{ background: "#eafbe7", borderColor: "#b9e6b0" }}>
            + add
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="pill" onClick={send} disabled={status === "sending"} style={{ background: "#ffd3e6", borderColor: "#f08fbb" }}>
            {status === "sending" ? "sending…" : status === "sent" ? "vote saved 💖" : "send my vote 💌"}
          </button>
          <button type="button" className="pill" onClick={() => setShowResults((s) => !s)} style={{ background: "#ece2ff", borderColor: "#c9b4f5" }}>
            {showResults ? "hide results" : "show results 👀"}
          </button>
          <button type="button" className="pill" onClick={copyLink} style={{ background: "#e6f4ff", borderColor: "#b5d8f7" }}>
            {copied ? "copied ✨" : "copy link 🔗"}
          </button>
        </div>

        {problem && (
          <p className="text-sm font-bold" style={{ color: "#a0306b" }}>
            couldn't reach the polls just now. try again in a moment.
          </p>
        )}
      </section>

      {showResults && (
        <section className="bubble p-4 sm:p-6 space-y-4" style={{ background: "#f4eeff", borderColor: "#c9b4f5", boxShadow: "0 6px 0 #c9b4f5" }}>
          <h2 className="text-xl font-bold">
            results · {votes?.length ?? 0} {votes?.length === 1 ? "vote" : "votes"}
          </h2>
          {!votes?.length ? (
            <p className="text-sm">{votes ? "nobody has voted yet. be the first!" : "no results to show yet."}</p>
          ) : (
            <>
              <ol className="space-y-2">
                {results.map((r, i) => (
                  <li key={r.name}>
                    <div className="flex justify-between gap-2 text-sm font-bold">
                      <span className="break-words">{i + 1}. {r.name}</span>
                      <span className="whitespace-nowrap font-medium">
                        {r.points} pts · avg place {r.ballots ? (r.places / r.ballots).toFixed(1) : "–"}
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-white/70 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(r.points / top) * 100}%`, background: "linear-gradient(90deg, #f7b6d2, #c9b4f5)" }} />
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
    </Shell>
  );
};

const Polls = () => {
  const { id } = useParams();
  if (!id) return <PollList />;
  const poll = polls.find((p) => p.id === id);
  if (!poll) {
    return (
      <Shell>
        <p className="text-center font-bold">there's no poll here 🥲</p>
        <p className="text-center text-sm">
          <Link to="/polls" className="underline">see all polls</Link>
        </p>
      </Shell>
    );
  }
  return <PollPage key={poll.id} poll={poll} />;
};

export default Polls;
