"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { siteConfig } from '../siteConfig';

export default function SplashScreen() {
  const [show, setShow] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const hasSeenSplash = sessionStorage.getItem('hasSeenSplash') === 'true';

    if (!hasSeenSplash) {
      setShow(true);
      const timer = setTimeout(() => {
        exitSplash();
      }, 2200);
      return () => clearTimeout(timer);
    } else {
      // 容错处理：确保直接访问时类名存在
      document.documentElement.classList.add('splash-seen');
    }
  }, []);

  const exitSplash = () => {
    setShow(false);
    sessionStorage.setItem('hasSeenSplash', 'true');

    // 【核心解封】：动画快结束时，给 html 加上类名，CSS 会自动把内容显示出来
    setTimeout(() => {
      document.documentElement.classList.add('splash-seen');
    }, 500);
  };

  if (!isMounted) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash-screen-container"
          exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[100000] flex flex-col items-center justify-center bg-white dark:bg-slate-950"
        >
          <div className="relative z-10 flex flex-col items-center">
            {/* 三件套：我 —— 心电波形 —— 她（间距收小） */}
            <div className="flex items-center w-72 md:w-[26rem] mb-10">
              {/* 左：我的头像 */}
              <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute -inset-1 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-60 blur-[2px]"
                />
                <div className="relative w-full h-full rounded-full p-1 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
                  <img src={siteConfig.avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                </div>
              </div>

              {/* 中：心电波形（左→右无缝滚动，粉色辉光） */}
              <span className="relative z-20 select-none flex-1 min-w-0 mx-2 md:mx-4 h-6 md:h-8 overflow-hidden">
                <div className="absolute inset-0 w-[200%] flex ecg-scroll">
                  {[0, 1].map(i => (
                    <svg key={i} viewBox="0 0 100 40" preserveAspectRatio="none" className="w-1/2 h-full" fill="none">
                      <path
                        d="M0,20 L28,20 L32,20 L36,12 L40,28 L44,4 L48,34 L52,16 L56,20 L64,20 L67,15 L70,20 L100,20"
                        stroke="#ec4899"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        className="ecg-trace"
                      />
                    </svg>
                  ))}
                </div>
              </span>

              {/* 右：她的头像 */}
              <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0">
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute -inset-1 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 opacity-60 blur-[2px]"
                />
                <div className="relative w-full h-full rounded-full p-1 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
                  <img src={siteConfig.partnerAvatarUrl} alt="Partner Avatar" className="w-full h-full rounded-full object-cover" />
                </div>
              </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
              /* 波形滚动：左 → 右 无缝循环 */
              .ecg-scroll {
                animation: ecgScroll 3.2s linear infinite;
              }
              @keyframes ecgScroll {
                from { transform: translateX(-50%); }
                to   { transform: translateX(0); }
              }
              /* 粉色荧光辉光 */
              .ecg-trace {
                filter: drop-shadow(0 0 4px rgba(236, 72, 153, 0.9));
              }
            `}} />

            <p className="text-[10px] font-black text-slate-400 tracking-[0.5em] mb-8">INITIALIZING SYSTEM</p>

            <div className="w-40 h-[1.5px] bg-slate-200 dark:bg-slate-800 relative">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
                className="absolute top-0 left-0 h-full bg-pink-500 shadow-[0_0_12px_rgba(236,72,153,0.8)]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}