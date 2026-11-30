// 手机端底部液态磨砂 Tab
// 视觉与动效来源：mockups/liquid-tab-demo.html（拉长 → 流过中间 → 收缩 → 回弹，520ms）
// 实现要点：createPortal 挂 body（脱离内容区 transform），测量全用栏内相对坐标，边界钳制防首尾裁切
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

type TabItem = {
  name: string;
  href: string;
  icon: ReactNode;
};

const TABS: TabItem[] = [
  {
    name: "首页",
    href: "/",
    icon: <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    name: "归档",
    href: "/timeline",
    icon: <path d="M4 7h16M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM10 11h4" />,
  },
  {
    name: "照片墙",
    href: "/photowall",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="M3 17l5-4 4 3 3-2 6 4" />
      </>
    ),
  },
  {
    name: "音乐",
    href: "/music",
    icon: (
      <>
        <circle cx="7" cy="18" r="2.5" />
        <circle cx="17" cy="16" r="2.5" />
        <path d="M9.5 18V6l10-2v12" />
      </>
    ),
  },
  {
    name: "关于",
    href: "/about",
    icon: <path d="M12 21s-7.5-4.7-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12c-2 4.3-9.5 9-9.5 9z" />,
  },
];

type TabRect = { left: number; width: number; center: number };

export default function MobileTabBar() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);
  const prevIndexRef = useRef(-1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const activeIndex = TABS.findIndex((tab) =>
    tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`)
  );

  // 统一测量：全部换算成「导航栏内部相对坐标」，避免视口绝对坐标混用导致偏移
  const measure = useCallback((): TabRect[] | null => {
    const bar = barRef.current;
    if (!bar) return null;
    const barRect = bar.getBoundingClientRect();
    const nodes = Array.from(bar.querySelectorAll<HTMLElement>("[data-tab]"));
    return nodes.map((node) => {
      const r = node.getBoundingClientRect();
      const left = r.left - barRect.left;
      return { left, width: r.width, center: left + r.width / 2 };
    });
  }, []);

  const clampTx = useCallback((tx: number, width: number, stretch: number) => {
    const bar = barRef.current;
    if (!bar) return tx;
    const barWidth = bar.clientWidth;
    // scaleX 以中心为原点，视觉左缘 = tx - W*(s-1)/2，视觉宽 = W*s
    const halfOverflow = (width * stretch) / 2 - width / 2;
    const visualLeft = tx - halfOverflow;
    // 右缘不得越界：visualLeft + W*s <= barWidth
    const maxLeft = barWidth - width - 2 * halfOverflow;
    if (visualLeft < 0) return tx - visualLeft;
    if (visualLeft > maxLeft) return tx + (maxLeft - visualLeft);
    return tx;
  }, []);

  const place = useCallback(
    (index: number) => {
      const rects = measure();
      const pill = pillRef.current;
      if (!rects || !pill || index < 0 || !rects[index]) return;
      const target = rects[index];
      animRef.current?.cancel();
      animRef.current = null;
      pill.style.width = `${target.width}px`;
      pill.style.transform = `translateX(${target.left}px) scaleX(1)`;
    },
    [measure]
  );

  // 液态流动：拉长 → 流过中间 → 收缩 → 回弹（五帧，与设计稿一致）
  const liquidMove = useCallback(
    (from: TabRect, to: TabRect) => {
      const pill = pillRef.current;
      if (!pill) return;

      const dir = Math.sign(to.center - from.center) || 1;
      const dist = Math.abs(to.center - from.center);
      // 距离越远拉得越长（上限 1.7 倍），相邻 Tab 几乎不鼓包
      const stretch = Math.min(1 + dist / 160, 1.7);

      // 中段位置也要钳制：胶囊拉长时不得越出导航栏左右缘（首尾 Tab 会被裁切）
      const midRaw = (from.center + to.center) / 2 - 32 * dir * (stretch - 1) - to.width / 2;
      const midTx = clampTx(midRaw, to.width, stretch);
      const endTx = clampTx(to.left, to.width, 1);
      const shrink = Math.max(1 - dist / 500, 0.82);

      pill.style.width = `${to.width}px`;
      animRef.current?.cancel();

      const anim = pill.animate(
        [
          { transform: `translateX(${from.left}px) scaleX(1)`, easing: "cubic-bezier(.45,0,.55,1)" },
          {
            transform: `translateX(${midTx}px) scaleX(${stretch})`,
            offset: 0.42,
            easing: "cubic-bezier(.3,0,.4,1)",
          },
          {
            transform: `translateX(${endTx}px) scaleX(${shrink})`,
            offset: 0.75,
            easing: "cubic-bezier(.34,1.3,.64,1)",
          },
          {
            transform: `translateX(${endTx}px) scaleX(1.08)`,
            offset: 0.9,
            easing: "cubic-bezier(.3,0,.3,1)",
          },
          { transform: `translateX(${endTx}px) scaleX(1)` },
        ],
        { duration: 520, fill: "forwards" }
      );
      animRef.current = anim;
      anim.onfinish = () => {
        // 收尾写入内联样式，避免长期持有 forwards 填充影响后续动画起点
        pill.style.transform = `translateX(${endTx}px) scaleX(1)`;
        anim.cancel();
        animRef.current = null;
      };
    },
    [clampTx]
  );

  // 路由变化 → 胶囊流动到新位置（首次挂载直接落位，不播放动画）
  useEffect(() => {
    if (!mounted || activeIndex < 0) return;
    if (prevIndexRef.current === activeIndex) {
      place(activeIndex);
      return;
    }
    const rects = measure();
    if (!rects) return;
    const from = prevIndexRef.current >= 0 ? rects[prevIndexRef.current] : null;
    const to = rects[activeIndex];
    if (!to) return;

    if (!from) {
      place(activeIndex);
    } else {
      liquidMove(from, to);
    }
    prevIndexRef.current = activeIndex;
  }, [activeIndex, mounted, measure, place, liquidMove]);

  // 尺寸变化（横竖屏、地址栏收起、字体加载）重新对位，避免胶囊与 Tab 错位
  // 注意：ResizeObserver 在 observe 后会立刻回调一次，若不比对尺寸就会打断正在播放的液态动画（表现为瞬移）
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const sizeRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    if (!mounted) return;
    const sync = (force = false) => {
      const bar = barRef.current;
      if (!bar) return;
      const w = bar.clientWidth;
      const h = bar.clientHeight;
      if (!force && w === sizeRef.current.w && h === sizeRef.current.h) return;
      sizeRef.current = { w, h };
      animRef.current?.cancel();
      animRef.current = null;
      place(activeIndexRef.current);
    };
    const onResize = () => sync();
    const onOrient = () => sync(true);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onOrient);
    const observer = new ResizeObserver(() => sync());
    if (barRef.current) observer.observe(barRef.current);
    // 字体晚于首帧加载会改变 Tab 宽高，字体就绪后强制重测一次
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) sync(true);
    });
    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrient);
      observer.disconnect();
    };
  }, [mounted, place]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-x-0 bottom-0 z-50 md:hidden"
      style={{ padding: "0 12px calc(14px + env(safe-area-inset-bottom, 0px))" }}
    >
      <div
        ref={barRef}
        className="relative flex h-[62px] items-stretch overflow-hidden rounded-[22px] px-[9px] ring-1 ring-inset ring-white/60 bg-white/55 backdrop-blur-[20px] shadow-[0_8px_32px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.45)] dark:ring-white/15 dark:bg-white/10 dark:shadow-[0_8px_32px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]"
      >
        <div
          ref={pillRef}
          className="pointer-events-none absolute top-[7px] bottom-[7px] left-0 z-0 rounded-[16px] bg-indigo-500/90 ring-1 ring-inset ring-white/40 shadow-[0_2px_10px_rgba(99,102,241,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] will-change-transform dark:bg-white/16 dark:ring-white/25 dark:shadow-[0_2px_10px_rgba(99,102,241,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]"
          style={{ width: 0, transform: "translateX(0px)" }}
        />

        {TABS.map((tab) => {
          const isActive = TABS[activeIndex]?.href === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              data-tab
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-[3px] transition-colors duration-200 ${
                isActive ? "text-white" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-[19px] w-[19px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2] transition-all duration-300 ${
                  isActive ? "drop-shadow-[0_0_6px_rgba(165,180,252,0.85)]" : ""
                }`}
              >
                {tab.icon}
              </svg>
              <span className="text-[10px] font-semibold leading-none">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </div>,
    document.body
  );
}
