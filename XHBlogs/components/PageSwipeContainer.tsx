// 手机端横向滑动切页（路线 B：相邻页占位 + 松手路由跳转）
// 设计约束：
//  1. 只在手机端生效（md 以上完全不绑定事件，PC 端零影响）
//  2. 手势与纵向滚动互不干扰：只有横向占优才接管，且容器 touch-action: pan-y
//  3. 拖动中显示的是「相邻页占位卡」而非真实页面——真页面要等 RSC 取数，做不到跟手
//  4. 松手超阈值 → 当前页滑出 → router.push → 新页从对侧滑入；不足阈值 → 回弹
//  5. 想整体关掉：把 ENABLED 改成 false 即可，其余代码不用动
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const ENABLED = true;

const NAV = [
  { name: "首页", href: "/" },
  { name: "归档", href: "/timeline" },
  { name: "照片墙", href: "/photowall" },
  { name: "音乐", href: "/music" },
  { name: "关于", href: "/about" },
];

const OUT_MS = 220;
const IN_MS = 260;
const COMMIT_RATIO = 0.22; // 超过屏宽 22% 即切换
const COMMIT_VELOCITY = 0.6;  // px/ms，轻扫必须同时滑过 50px 才算
const AXIS_LOCK = 10;

type Dir = -1 | 1; // -1 = 往右滑（上一页），1 = 往左滑（下一页）

export default function PageSwipeContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);

  const [preview, setPreview] = useState<{ dir: Dir; index: number } | null>(null);
  const pendingDirRef = useRef<Dir | null>(null);
  const navLockRef = useRef(false);

  const dragRef = useRef({
    active: false,
    axis: null as null | "x" | "y",
    startX: 0,
    startY: 0,
    dx: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    index: 0,
    previewIndex: -1,
  });

  const indexOf = useCallback((path: string) => {
    const i = NAV.findIndex((n) => (n.href === "/" ? path === "/" : path === n.href || path.startsWith(`${n.href}/`)));
    return i;
  }, []);

  const width = () => (wrapRef.current ? wrapRef.current.clientWidth : window.innerWidth);

  // 路由变化后：若来自滑动，则从对侧滑入；否则清零（点击 Tab 切换走这条路）
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const dir = pendingDirRef.current;
    pendingDirRef.current = null;
    animRef.current?.cancel();

    if (!dir) {
      el.style.transition = "none";
      el.style.transform = "";
      el.style.willChange = "";
      navLockRef.current = false;
      setPreview(null);
      return;
    }
    const w = width();
    el.style.transition = "none";
    el.style.willChange = "transform";
    el.style.transform = `translate3d(${dir > 0 ? w : -w}px,0,0)`;
    requestAnimationFrame(() => {
      el.style.transition = `transform ${IN_MS}ms cubic-bezier(.22,.9,.28,1)`;
      el.style.transform = "translate3d(0,0,0)";
      window.setTimeout(() => {
        el.style.transition = "none";
        el.style.transform = "";
        el.style.willChange = "";
        navLockRef.current = false;
        setPreview(null); // 入场结束再撤预览，期间它被内容层压住，不会露白
      }, IN_MS + 30);
    });
  }, [pathname]);

  useLayoutEffect(() => {
    const p = previewRef.current;
    if (!p) return;
    const w = width();
    const dx = dragRef.current.dx;
    p.style.transition = "none";
    p.style.transform = `translate3d(${(preview?.dir ?? 1) > 0 ? w + dx : -w + dx}px,0,0)`;
  }, [preview]);

  useEffect(() => {
    if (!ENABLED) return;
    const el = contentRef.current;
    if (!el) return;

    const excluded = (target: EventTarget | null) => {
      const t = target as HTMLElement | null;
      if (!t || !t.closest) return true;
      return !!t.closest('[data-no-swipe],input,textarea,select,[contenteditable="true"]');
    };

    const onStart = (e: TouchEvent) => {
      if (navLockRef.current) return;
      if (e.touches.length !== 1 || excluded(e.target)) return;
      const d = dragRef.current;
      d.active = true;
      d.axis = null;
      d.startX = e.touches[0].clientX;
      d.startY = e.touches[0].clientY;
      d.dx = 0;
      d.lastX = d.startX;
      d.lastT = performance.now();
      d.velocity = 0;
      d.index = indexOf(pathname);
      animRef.current?.cancel();
      el.style.transition = "none";
      el.style.willChange = "transform";
    };

    const onMove = (e: TouchEvent) => {
      const d = dragRef.current;
      if (!d.active || e.touches.length !== 1) return;
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const dx = x - d.startX;
      const dy = y - d.startY;

      if (!d.axis) {
        if (Math.abs(dx) > AXIS_LOCK && Math.abs(dx) > Math.abs(dy) * 1.2) d.axis = "x";
        else if (Math.abs(dy) > AXIS_LOCK) {
          d.axis = "y";
          d.active = false;
          return;
        } else return;
      }
      if (d.axis !== "x") return;

      const now = performance.now();
      const dt = now - d.lastT;
      if (dt > 0) d.velocity = (x - d.lastX) / dt;
      d.lastX = x;
      d.lastT = now;

      // 边界橡皮筋：首页往右、末页往左不给过
      const atStart = d.index <= 0 && dx > 0;
      const atEnd = d.index >= NAV.length - 1 && dx < 0;
      const applied = atStart || atEnd ? dx * 0.28 : dx;
      d.dx = applied;
      el.style.transform = `translate3d(${applied}px,0,0)`;

      // 相邻页占位预览
      const w = width();
      const dir: Dir = dx < 0 ? 1 : -1;
      const nextIndex = d.index + dir;
      const valid = nextIndex >= 0 && nextIndex < NAV.length;
      if (!valid) {
        setPreview(null);
        d.previewIndex = -1;
        return;
      }
      if (d.previewIndex !== nextIndex) {
        d.previewIndex = nextIndex;
        setPreview({ dir, index: nextIndex });
      }
      const p = previewRef.current;
      if (p) p.style.transform = `translate3d(${dir > 0 ? w + applied : -w + applied}px,0,0)`;
    };

    const onEnd = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      if (d.axis !== "x") return;

      const w = width();
      const dx = d.dx;
      const dir: Dir = dx < 0 ? 1 : -1;
      const targetIndex = d.index + dir;
      const inRange = targetIndex >= 0 && targetIndex < NAV.length;
      const far = Math.abs(dx) > w * COMMIT_RATIO;
      const flick = Math.abs(d.velocity) > COMMIT_VELOCITY && Math.abs(dx) > 50;
      const passed = far || flick;

      if (!inRange || !passed) {
        // 回弹
        el.style.transition = `transform 280ms cubic-bezier(.22,.9,.28,1)`;
        el.style.transform = "translate3d(0,0,0)";
        setPreview(null);
        window.setTimeout(() => {
          el.style.transition = "none";
          el.style.transform = "";
          el.style.willChange = "";
        }, 300);
        return;
      }

      // 提交：滑出 → 跳路由
      const target = NAV[targetIndex];
      const p = previewRef.current;
      navLockRef.current = true;
      pendingDirRef.current = dir;
      el.style.transition = `transform ${OUT_MS}ms cubic-bezier(.4,0,.6,1)`;
      el.style.transform = `translate3d(${dir > 0 ? -w : w}px,0,0)`;
      if (p) {
        p.style.transition = `transform ${OUT_MS}ms cubic-bezier(.4,0,.6,1)`;
        p.style.transform = "translate3d(0,0,0)";
      }
      window.setTimeout(() => {
        router.push(target.href);
        // 兜底：若路由未变化（同一路由或失败），解除锁定并复位
        window.setTimeout(() => {
          if (pendingDirRef.current !== null) {
            pendingDirRef.current = null;
            navLockRef.current = false;
            el.style.transition = "none";
            el.style.transform = "";
            el.style.willChange = "";
            setPreview(null);
          }
        }, 900);
      }, OUT_MS);
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [pathname, indexOf, router]);

  if (!ENABLED) return <>{children}</>;

  const pv = preview ? NAV[preview.index] : null;

  return (
    <div ref={wrapRef} className="relative flex-1 flex flex-col min-h-0">
      {/* 相邻页占位（在内容层下方）*/}
      <div
        ref={previewRef}
        aria-hidden
        className="pointer-events-none md:hidden fixed inset-0 z-0 flex flex-col items-center justify-center gap-4 px-6"
      >
        {pv && (
          <div className="w-[86%] max-w-[320px] rounded-[28px] border border-white/50 dark:border-white/10 bg-white/45 dark:bg-slate-900/45 backdrop-blur-xl px-7 py-9 shadow-[0_18px_48px_rgba(15,23,42,0.18)]">
            <div className="text-[10px] font-black tracking-[0.32em] text-indigo-500/80">即将进入</div>
            <div className="mt-2 text-[30px] font-black text-slate-800 dark:text-slate-100">{pv.name}</div>
            <div className="mt-6 space-y-2.5 opacity-70">
              <div className="h-3 rounded-full bg-slate-500/25 dark:bg-white/15" style={{ width: "86%" }} />
              <div className="h-3 rounded-full bg-slate-500/20 dark:bg-white/12" style={{ width: "100%" }} />
              <div className="h-3 rounded-full bg-slate-500/15 dark:bg-white/10" style={{ width: "72%" }} />
              <div className="h-16 rounded-2xl bg-slate-500/12 dark:bg-white/8" />
            </div>
          </div>
        )}
      </div>

      {/* 内容层 */}
      <div
        ref={contentRef}
        className="relative z-10 flex-1 flex flex-col min-h-0 touch-pan-y"
      >
        {children}
      </div>
    </div>
  );
}
