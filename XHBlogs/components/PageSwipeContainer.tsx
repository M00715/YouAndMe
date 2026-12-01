// 手机端横向滑动切页（只滑内容层，背景不动）
// 思路：背景是 layout 里的 fixed 层，本来就不随页面滚动；这里只把「内容布局」横向位移，
//      松手超阈值 → 内容滑出 → router.push → 新页从对侧滑入。不渲染任何预览 / iframe，
//      拖动时露出来的是同一张背景，视觉上是连续的。
// 约束：只在手机端绑事件；纵向滚动与表单/灯箱不接管；静止时不写 transform，避免破坏页内 fixed 定位。
// 关闭：ENABLED = false
"use client";

import { useCallback, useEffect, useRef } from "react";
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
const COMMIT_RATIO = 0.22;
const COMMIT_VELOCITY = 0.6;
const AXIS_LOCK = 10;

type Dir = -1 | 1;

export default function PageSwipeContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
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
  });

  const indexOf = useCallback(
    (path: string) =>
      NAV.findIndex((n) => (n.href === "/" ? path === "/" : path === n.href || path.startsWith(`${n.href}/`))),
    []
  );

  const width = () => (wrapRef.current ? wrapRef.current.clientWidth : window.innerWidth);

  // 路由变化：若来自滑动则从对侧滑入，否则直接归位（点击 Tab 走这条）
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const dir = pendingDirRef.current;
    pendingDirRef.current = null;

    if (!dir) {
      el.style.transition = "none";
      el.style.transform = "";
      el.style.willChange = "";
      el.style.opacity = "";
      navLockRef.current = false;
      return;
    }
    const w = width();
    el.style.transition = "none";
    el.style.willChange = "transform, opacity";
    el.style.transform = `translate3d(${dir > 0 ? w : -w}px,0,0)`;
    el.style.opacity = "0.6";
    requestAnimationFrame(() => {
      el.style.transition = `transform ${IN_MS}ms cubic-bezier(.22,.9,.28,1), opacity ${IN_MS}ms ease-out`;
      el.style.transform = "translate3d(0,0,0)";
      el.style.opacity = "1";
      window.setTimeout(() => {
        el.style.transition = "none";
        el.style.transform = "";
        el.style.willChange = "";
        el.style.opacity = "";
        navLockRef.current = false;
      }, IN_MS + 30);
    });
  }, [pathname]);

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
      el.style.transition = "none";
      el.style.willChange = "transform, opacity";
      el.style.opacity = "1";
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

      // 首尾橡皮筋
      const atStart = d.index <= 0 && dx > 0;
      const atEnd = d.index >= NAV.length - 1 && dx < 0;
      const applied = atStart || atEnd ? dx * 0.28 : dx;
      d.dx = applied;

      const w = width();
      const progress = Math.min(Math.abs(applied) / w, 1);
      el.style.transform = `translate3d(${applied}px,0,0)`;
      // 滑出越多内容越淡，避免「整块卡片漂在背景上」的廉价感
      el.style.opacity = `${1 - progress * 0.35}`;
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

      if (!inRange || !(far || flick)) {
        el.style.transition = `transform 280ms cubic-bezier(.22,.9,.28,1), opacity 280ms ease-out`;
        el.style.transform = "translate3d(0,0,0)";
        el.style.opacity = "1";
        window.setTimeout(() => {
          el.style.transition = "none";
          el.style.transform = "";
          el.style.willChange = "";
          el.style.opacity = "";
        }, 300);
        return;
      }

      const target = NAV[targetIndex];
      navLockRef.current = true;
      pendingDirRef.current = dir;
      el.style.transition = `transform ${OUT_MS}ms cubic-bezier(.4,0,.6,1), opacity ${OUT_MS}ms ease-in`;
      el.style.transform = `translate3d(${dir > 0 ? -w : w}px,0,0)`;
      el.style.opacity = "0.5";
      window.setTimeout(() => {
        router.push(target.href);
        // 兜底：路由未变化时解锁并复位
        window.setTimeout(() => {
          if (pendingDirRef.current !== null) {
            pendingDirRef.current = null;
            navLockRef.current = false;
            el.style.transition = "none";
            el.style.transform = "";
            el.style.willChange = "";
            el.style.opacity = "";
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

  return (
    <div ref={wrapRef} className="relative flex-1 flex flex-col min-h-0">
      <div ref={contentRef} className="relative z-10 flex-1 flex flex-col min-h-0 touch-pan-y">
        {children}
      </div>
    </div>
  );
}
