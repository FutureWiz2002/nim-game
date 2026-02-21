"use client";

import { useState, useEffect } from "react";

const INITIAL_STACKS = [3, 5, 7, 11];

type Turn = "human" | "computer" | "computer_pending";

/** Returns optimal move (stackIndex, coinsToRemove) or a random legal move if position is losing. */
function getComputerMove(currentStacks: number[]): { stackIndex: number; coinsToRemove: number } | null {
  const nimSum = currentStacks.reduce((a, b) => a ^ b, 0);
  const nonEmptyStacks = currentStacks
    .map((count, i) => ({ count, i }))
    .filter(({ count }) => count > 0);

  if (nonEmptyStacks.length === 0) return null;

  if (nimSum !== 0) {
    for (const { count, i } of nonEmptyStacks) {
      const targetSize = count ^ nimSum;
      if (targetSize < count) {
        return { stackIndex: i, coinsToRemove: count - targetSize };
      }
    }
  }

  const { count, i } = nonEmptyStacks[Math.floor(Math.random() * nonEmptyStacks.length)];
  return { stackIndex: i, coinsToRemove: 1 };
}

function applyMove(stacks: number[], stackIndex: number, coinsToRemove: number): number[] {
  const next = [...stacks];
  next[stackIndex] = Math.max(0, next[stackIndex] - coinsToRemove);
  return next;
}

export default function NimGame() {
  const [stacks, setStacks] = useState<number[]>([...INITIAL_STACKS]);
  const [firstMoveChosen, setFirstMoveChosen] = useState(false);
  const [turn, setTurn] = useState<Turn>("human");
  const [stackChosenThisTurn, setStackChosenThisTurn] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<"human" | "computer" | null>(null);

  const totalCoins = stacks.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (turn !== "computer" || gameOver || totalCoins === 0) return;

    const move = getComputerMove(stacks);
    if (!move) return;

    const timer = setTimeout(() => {
      const nextStacks = applyMove(stacks, move.stackIndex, move.coinsToRemove);
      setStacks(nextStacks);
      const newTotal = nextStacks.reduce((a, b) => a + b, 0);
      if (newTotal === 0) {
        setGameOver(true);
        setWinner("computer");
      } else {
        setTurn("human");
        setStackChosenThisTurn(null);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [turn, gameOver, stacks, totalCoins]);

  const handleRemoveCoin = (stackIndex: number) => {
    if (turn !== "human" || gameOver || stacks[stackIndex] === 0) return;
    if (stackChosenThisTurn !== null && stackChosenThisTurn !== stackIndex) return;

    setStackChosenThisTurn((prev) => prev ?? stackIndex);
    const newStacks = applyMove(stacks, stackIndex, 1);
    setStacks(newStacks);

    const newTotal = newStacks.reduce((a, b) => a + b, 0);
    if (newTotal === 0) {
      setGameOver(true);
      setWinner("human");
    }
  };

  const endHumanTurn = () => {
    setStackChosenThisTurn(null);
    setTurn("computer_pending");
    setTurn("computer");
  };

  const resetGame = () => {
    setStacks([...INITIAL_STACKS]);
    setFirstMoveChosen(false);
    setTurn("human");
    setStackChosenThisTurn(null);
    setGameOver(false);
    setWinner(null);
  };

  const humanCanInteract = firstMoveChosen && turn === "human" && !gameOver;
  const canClickStack = (stackIndex: number) =>
    humanCanInteract && (stackChosenThisTurn === null || stackChosenThisTurn === stackIndex);

  return (
    <div className="flex flex-col items-center gap-8 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Nim
      </h1>
      <p className="text-center text-zinc-600 dark:text-zinc-400">
        You vs computer. Take 1 or more coins from one stack. Last coin wins.
      </p>

      {!firstMoveChosen ? (
        <div className="flex flex-col items-center gap-4">
          <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
            Who goes first?
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setFirstMoveChosen(true)}
              className="rounded-xl bg-amber-500 px-6 py-3 font-medium text-white transition-colors hover:bg-amber-600"
            >
              I&apos;ll go first
            </button>
            <button
              onClick={() => {
                setFirstMoveChosen(true);
                setTurn("computer");
              }}
              className="rounded-xl border-2 border-amber-500 bg-transparent px-6 py-3 font-medium text-amber-600 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30"
            >
              Let computer move first
            </button>
          </div>
        </div>
      ) : !gameOver ? (
        <p className="text-lg font-medium text-amber-700 dark:text-amber-400">
          {turn === "computer" && "Computer is thinking…"}
          {turn === "human" && "Your turn — click top coins to remove (as many as you like), then End my turn."}
          {turn === "computer_pending" && "Your move is done. Let computer play when ready."}
        </p>
      ) : (
        <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
          {winner === "human" ? "You win!" : "Computer wins!"}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-10">
        {stacks.map((count, stackIndex) => (
          <div
            key={stackIndex}
            className="flex flex-col items-center gap-3"
          >
            <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Stack {stackIndex + 1}
            </span>
            <div
              className={`
                flex min-h-[140px] w-14 flex-col justify-end rounded-xl border-2 border-zinc-200 bg-zinc-100/80 p-1.5 dark:border-zinc-700 dark:bg-zinc-800/50
                ${(gameOver || count === 0 || !humanCanInteract) ? "opacity-90" : ""}
              `}
            >
              {Array.from({ length: count }).map((_, i) => {
                const isTopCoin = i === count - 1;
                const isClickable = isTopCoin && !gameOver && canClickStack(stackIndex);
                const coinClass = `
                  -mb-1.5 flex h-7 w-9 shrink-0 items-center justify-center rounded-full border border-amber-600/40 bg-gradient-to-b from-amber-300 to-amber-500 shadow-md last:mb-0
                  dark:from-amber-500 dark:to-amber-700
                  ${isClickable ? "cursor-pointer transition-transform hover:scale-105 hover:shadow-lg active:scale-95" : "cursor-default"}
                  ${isTopCoin && !isClickable ? "cursor-not-allowed opacity-70" : ""}
                `;
                return isClickable ? (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleRemoveCoin(stackIndex)}
                    className={coinClass}
                    aria-label={`Remove top coin from stack ${stackIndex + 1}`}
                  />
                ) : (
                  <div key={i} className={coinClass} aria-hidden />
                );
              })}
            </div>
            <span className="text-xs text-zinc-400">{count} coin{count !== 1 ? "s" : ""}</span>
          </div>
        ))}
      </div>

      {turn === "human" && firstMoveChosen && !gameOver && (
        <button
          onClick={endHumanTurn}
          className="rounded-xl border-2 border-slate-400 bg-white px-6 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-500 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700"
        >
          End my turn
        </button>
      )}
      <button
        onClick={resetGame}
        className="rounded-full border border-zinc-300 bg-white px-5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
      >
        New game
      </button>
    </div>
  );
}
