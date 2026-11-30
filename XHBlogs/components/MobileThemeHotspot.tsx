// 手机端主题切换手势：仅在首页的左上角 / 右上角空白区域长按 600ms 生效
// 为什么不用「长按任意空白」：整页铺开的热区会吃掉页面原本的点击与外链，风险太大。
// 只在首页两块固定空白角、只认触屏 pointerType，PC（有顶栏开关）不参与。
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";

const HOLD_MS = 600;
const MOVE_TOLERANCE = 12;
const HINT_MS = 1400;

type Side = "left" | "right";

export default function MobileThemeHotspot() {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();
  const [pressing, setPressing] = useState<Side | null>(null);
  const [hint, setHint] = useState<{ side: Side; text: string } | null>(null);
  const timerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    clearTimer();
    setPressing(null);
  }, [clearTimer]);

  useEffect(
    () => () => {
      clearTimer();
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    },
    [clearTimer]
  );

  // 路由离开首页时手势失效，同时清掉未完成的计时器
  useEffect(() => {
    cancel();
    setHint(null);
  }, [pathname, cancel]);

  const handleDown = (side: Side) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return; // 触屏专用，避免 PC 误触
    originRef.current = { x: e.clientX, y: e.clientY };
    setPressing(side);
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPressing(null);
      const nextDark = !isDark;
      toggleTheme();
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(12);
      setHint({ side, text: nextDark ? "深色模式" : "浅色模式" });
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setHint(null), HINT_MS);
    }, HOLD_MS);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (timerRef.current === null) return;
    const dx = e.clientX - originRef.current.x;
    const dy = e.clientY - originRef.current.y;
    if (Math.hypot(dx, dy) > MOVE_TOLERANCE) cancel();
  };

  if (pathname !== "/") return null;

  return (
    <div className="md:hidden">
      {(["left", "right"] as Side[]).map((side) => (
        <div
          key={side}
          role="button"
          aria-label={`长按切换主题（${side === "left" ? "左上角" : "右上角"}）`}
          onPointerDown={handleDown(side)}
          onPointerMove={handleMove}
          onPointerUp={cancel}
          onPointerCancel={cancel}
          onPointerLeave={cancel}
          onContextMenu={(e) => e.preventDefault()}
          className={`fixed top-0 z-40 h-[88px] w-[88px] touch-pan-y select-none [-webkit-touch-callout:none] ${
            side === "left" ? "left-0" : "right-0"
          }`}
          style={{ WebkitTapHighlightColor: "transparent" }}
        >
          {/* 长按中的反馈：从角落渗出的柔和光斑，松手即散 */}
          <div
            className={`pointer-events-none absolute h-24 w-24 rounded-full bg-indigo-400/25 blur-xl transition-all duration-300 ${
              side === "left" ? "-left-8 -top-8" : "-right-8 -top-8"
            } ${pressing === side ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
          />

          {/* 切换结果提示：短促淡入淡出，位置贴着按下的那个角 */}
          <div
            className={`pointer-events-none absolute top-[52px] whitespace-nowrap rounded-full bg-slate-900/80 dark:bg-slate-700/80 px-3 py-1 text-[11px] font-bold text-white shadow-lg backdrop-blur-md transition-all duration-300 ${
              side === "left" ? "left-4" : "right-4"
            } ${hint?.side === side ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"}`}
          >
            {hint?.side === side ? hint.text : ""}
          </div>
        </div>
      ))}
    </div>
  );
}
