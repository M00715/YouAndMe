# 修改日志（CHANGELOG）

> 约定：**每执行一次项目操作，必须在本文末尾追加一条记录**，便于回溯。格式：日期 | 操作 | 涉及文件 | Git 提交号 | 备注。
> Git 提交与日志同步：提交号以 `git log --oneline` 为准。

---

## 2026-11-29

| 时间 | 操作 | 涉及文件 | 提交号 | 备注 |
|------|------|---------|--------|------|
| 上午 | 项目复制至 `YouandMe/`，原下载（`XinghuisamaBlogs/`）保留作备份 | 全部 | — | 排除 node_modules，另装依赖 |
| 上午 | Git 初始化 + 原始版本留底 | 全部 | `32070a8` | 仓库级身份 Li / li@local.dev |
| 上午 | M1 导航精简：导航只留「首页/归档/照片墙/音乐/关于」 | `Navbar.tsx`、`app/page.tsx`、`ProfileCard.tsx`、`AboutClient.tsx`、`about/page.tsx` | `2c93bb4` | 删除 projects/tree/moments/chatter/friends 路由+组件+数据（用户确认彻底删，-3921 行）；首页删说说轮播与每日选刊，ThemeToggleBlock 补位 |
| 上午 | 修复 Turbopack 工作区根误判（tailwindcss 解析失败） | `XHBlogs/next.config.ts`、`my-blog-manager/next.config.ts` | （含于 `2c93bb4`） | 根因：YouandMe 根目录 `.git` 触发误判；加 `turbopack.root: __dirname`。另：脏 `.next` 缓存会致请求挂起，需删缓存 |
| 上午 | 新建独立启动脚本 | `start-website.bat` | `e88d35e` | 双击启动，脱离对话会话运行 |
| 13:35 | 暂停 3D 宠物渲染（性能优化，代码保留） | `app/layout.tsx`、`data/petSelection.json` | `6fb42f0` | `activePet` 置 `"none"`；恢复改回 `coal`/`big-fish` 即可 |
| 13:49 | 创建本修改日志 | `CHANGELOG.md` | （本次） | 约定：每次操作必记录 |

## 待办里程碑（计划见 ../情侣网站改造计划.md）

- [ ] M2：Spring Boot 3 基座 + JWT 登录（`couple-server/`，本地资源存储方案融合其中）
- [ ] M3：磨砂玻璃登录页 + 前端对接
- [ ] M4+：恋爱计时 → 情侣日记 → 心愿单（逐个加）
- [ ] 性能后续：弹幕/粒子/背景轮播/音乐轮询按需加开关（用户确认后再动）
| 13:52 | 资源替换分析，生成《资源准备清单.md》 | `资源准备清单.md` | （本次提交） | 发现全站图片依赖作者图床 bu.dusays.com，必须本地化；视频无需准备 |
| 14:09 | 主题切换器改版：新增迷你圆钮（40px，日夜动画保留）放入 PC 导航栏站名左侧；首页 ThemeToggleBlock 大卡片撤下 | `components/ThemeToggleBlock.tsx`、`components/Navbar.tsx`、`app/page.tsx` | 本次提交 | 大卡片组件代码保留未删，首页暂不再使用；手机端导航未加（触发球菜单里本无主题切换） |
| 14:12 | 首页隐藏第二行 banner（文章轮播+照片墙海报），`false &&` 包裹代码保留 | `app/page.tsx` | 本次提交 | 恢复显示=把 false 改回 true；top5Posts/latestAlbum 变量保留未删 |
| 14:13 | 删除页脚原作者 ICP 备案（siteConfig.icpConfig 整项删除） | `siteConfig.ts` | 本次提交 | 组件侧 `icpConfig &&` 守卫未动，将来自己备案加回配置即自动显示 |
| 14:17 | 首页布局改版：个人名片改为通栏，CloudPlayer 与 LyricBar 改为左右排列（播放器5列/歌词7列） | `app/page.tsx` | 本次提交 | 手机端仍为上下堆叠（grid-cols-1） |
| 14:20 | 首页第二行比例调整：播放器 8/12、歌词栏 4/12；LyricBar 高度 h-20 改为 h-full（min-h-20 兜底），与播放器等高 | `app/page.tsx`、`components/LyricBar.tsx` | 本次提交 | grid 默认 stretch，两列自动等高 |
| 14:21 | 首页第二行宽度改回 5:7（用户要求），歌词栏等高（h-full）保留 | `app/page.tsx` | 本次提交 | — |
| 14:24 | 播放器与歌词栏改回上下排列（各自通栏），歌词栏高度恢复 h-20 | `app/page.tsx`、`components/LyricBar.tsx` | 本次提交 | — |
| 14:30 | 关于页改版：单头像改为双头像左右对立布局（中间💖），标题「关于我」→「关于我和她」 | `components/AboutClient.tsx`、`siteConfig.ts` | 本次提交 | 新增 partnerAvatarUrl 配置项，目前两张头像同图占位，待用户替换她的照片 |
| 14:32 | 双头像容器加 justify-between：两头像分列两端、爱心居中 | `components/AboutClient.tsx` | 本次提交 | 不满意去掉 justify-between 即恢复 |
| 14:33 | 头像中间的 💖 替换为心电图生命线 SVG，粉色描边 + 循环描绘动画 | `components/AboutClient.tsx` | 本次提交 | 动画 2.4s 循环：从左往右描线再擦除；想换回爱心撤销本条即可 |
| 14:35 | 生命线加长：固定宽度改为 flex-1 自适应拉伸，与两侧头像间隔 80px（电脑端） | `components/AboutClient.tsx` | 本次提交 | 手机端间隔降为 16px，否则 80px×2 + 双头像会超出屏宽溢出 |
| 14:36 | 生命线改细：strokeWidth 2.5 → 1.5 | `components/AboutClient.tsx` | 本次提交 | — |
| 14:38 | 生命线改版：取消从左往右描绘动画，改为默认贯穿直线 + 中段心跳波形在不规则时间点快速闪现/擦除（6s 循环 4 次随机时刻抖动） | `components/AboutClient.tsx` | 本次提交 | 抖动时刻写在 keyframes 里（2%/32%/65%/90% 附近），想要更"随机"可加更多时间点 |
| 14:40 | 生命线动画重构：由"静态直线+中段描线闪烁"改为"整条线带匀速平移"——直线始终可见，抖动波形随带子经过中间（左→右循环，4s，两端渐隐） | `components/AboutClient.tsx` | 本次提交 | 两份相同 SVG 无缝拼接 translateX(-50%→0)；方向反了改 keyframes 两个值互换即可 |
| 14:43 | 按用户截图重做双头像区：中间改为红色爱心（心跳双跳动画）+ 12 道蓝色放射光线（同步呼吸），生命线方案弃用；头像下方新增名字（siteConfig.myName/partnerName，默认 AMGY/Zhea） | `components/AboutClient.tsx`、`siteConfig.ts` | 本次提交 | 名字和头像都待用户换成真实资源 |
| 14:44 | 去掉双头像下方名字（用户要求），myName/partnerName 配置一并移除 | `components/AboutClient.tsx`、`siteConfig.ts` | 本次提交 | 心跳爱心+放射光线保留不变 |
| 14:47 | 心跳爱心方案替换为医院监护仪式心电屏：深色圆角屏幕（rgba(3,12,20,.88)）+ 荧光绿网格底纹 + 绿色心电波形匀速滚动（3.2s 循环，左→右）+ 辉光 | `components/AboutClient.tsx` | 本次提交 | 波形颜色/速度/方向均可调；两端头像仍为占位图 |
| 14:49 | 心电波形去掉监护仪深色背景/网格/边框，颜色绿色→粉色 #ec4899，滚动动画与辉光保留 | `components/AboutClient.tsx` | 本次提交 | — |
| 14:52 | 首页个人名片改双栏对峙布局：左栏「我头像+名字/简介」、右栏「名字/简介+她头像」（无生命线），中间竖分隔线；统计/社交图标行保持通栏不变 | `components/ProfileCard.tsx`、`siteConfig.ts` | 本次提交 | 新增 partnerName(Zhea)/partnerBio 占位配置，她的头像仍为占位图；统计与社交图标仍为原作者数据待替换 |
| 15:02 | 社交图标信息替换为用户本人：GitHub 链接 https://github.com/M00715，Google 图标指向 gmail（mailto:qq3155058225@gmail.com），邮箱 3155058225@qq.com、QQ 3155058225、微信 wxid_96ae0klc6sbs22（后三者点击复制）；gitee 已删除 | `siteConfig.ts`、`components/ProfileCard.tsx` | 两笔提交 | — |
| 15:08 | 进入加载动画（SplashScreen）改版：主体改为「我的头像+心电波形+她的头像」三件套（间距 mx-2/md:mx-4 收小），两个头像反向旋转光环；进度条 indigo→粉色；删掉站名大字 | `components/SplashScreen.tsx` | 本次提交 | 每个浏览器会话只播一次（sessionStorage），看效果需新开无痕窗口或清 sessionStorage |

## 项目进度快照（2026-11-29 15:10）

**已完成（前端改造阶段）**
- M1 导航精简：导航只留「首页/归档/照片墙/音乐/关于」，5 个功能页及数据彻底删除
- 性能优化：3D 宠物暂停渲染（petSelection.json 开关控制，代码保留）
- 关于页改版：双头像左右对立布局（space-between），中间粉色心电波形滚动动画（无背景无网格），标题改「关于我和她」，ICP 备案删除
- 首页改版：个人名片双栏对峙布局（左栏我/右栏她，中间竖分隔线）；banner（文章轮播+照片墙海报）隐藏待启用；播放器与歌词栏上下排列
- 社交图标：gitee 删除，GitHub(M00715)/Gmail/QQ/微信已替换为用户本人信息
- 加载动画：改为「双头像+心电波形」三件套，进度条粉色
- 工程化：next.config.ts 修复 Turbopack 根目录推断；start-website.bat 双击启动脚本；Git 全程留底

**待用户提供的资源**
- 两张头像照片（我的+她的）→ siteConfig.avatarUrl / partnerAvatarUrl
- 她的名字/简介 → siteConfig.partnerName / partnerBio
- 站名、bio、关于页长文、网易云音乐链接、相册照片（见 资源准备清单.md）

**下一步：M2 后端基座（Spring Boot）**
- couple-server/：Spring Boot 3.3 + Java 17 + Spring Security + JJWT + JPA
- 免安装版 MySQL 8 放 runtime/，Maven 仓库重定向到项目内 .m2-repo/
- 功能：users 表、JWT 登录/注册/me 接口、文件上传接口（MultipartFile → 本地磁盘 storage/，元数据入 SQL，文件不入库）、CORS 白名单 localhost:3000
- 后续 M3：磨砂玻璃登录页（Next.js /login），照片墙接入上传体系验证全链路
| 20:50 | M2 后端基座完成（用户确认目录结构后搭建）：couple-server/ 全套代码——pom(SpringBoot3.3.5/JWT0.12/阿里云镜像)、双Token认证（accessToken 7天+refreshToken 1个月落库轮换/吊销）、分片上传全家桶（init秒传断点续传/chunk/complete合并+MD5校验/定时清理）、/files/{md5} 支持 Range、PathSafety 防目录穿越、CORS 白名单；db/init.sql 建 4 张表（users/refresh_tokens/photos/upload_sessions）；注册接口按用户要求不开放，账号由 init.sql 种子写入 | `couple-server/` 全部 | 本次提交 | `mvn compile` 一次通过；MySQL 由用户自建，连接参数走环境变量 DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD/JWT_SECRET/STORAGE_DIR；Maven 仓库隔离在 .m2-repo/ |
| 21:18 | 排查 mvn spring-boot:run 启动失败（ClassNotFoundException）：确认为中文路径 fork JVM 的 Windows 坑；改用 java -jar 方式验证通过（Tomcat 初始化正常，假密码停在 DB 认证处=预期）；新增 start-backend.bat 双击启动脚本 | `start-backend.bat`、CHANGELOG | 本次提交 | 种子账号已就绪（seed.sql），待用户执行 seed + 用真实密码启动后即跑全链路验证 |
| 21:47 | 🎉 M2 全链路验收通过。关键修复：Spring Boot 错误转发到 /error 时被 Security 拦截 + OncePerRequestFilter 跳过导致所有错误状态码(400/404/405)被包装成 401——修复=放行 /error + shouldNotFilterErrorDispatch=false。验收清单全绿：登录200/错密401/无Token401/me200/refresh轮换200+旧Token401/logout吊销/分片上传init-chunk×2-status-complete全200/MD5校验/文件下载内容一致/秒传instant/Range 206/磁盘分桶/.txt被白名单拒绝400 | `SecurityConfig.java`、`JwtAuthFilter.java` | 两笔提交 | TRACE 日志定位根因（/error 转发）；jar 打包时需先停后端进程（Windows 文件锁） |
| 11-30 12:33 | 修复音乐接口 404：`app/api/music/route.ts` 文件头有 UTF-8 BOM（EF BB BF），Turbopack 加载路由模块失败；去除后接口正常返回网易歌曲数据（云月谣等 3 首正常）。weather 接口 404 同批消失（现为 500=未配 QWEATHER_KEY，属预期，资源清单"可暂缓"项） | `XHBlogs/app/api/music/route.ts` | 本次提交 | 网易上游源当前可达，播放/歌词可用 |
| 11-30 12:42 | 「关于」页移除 Tab 切换器（自我介绍/研究动态按钮组）：默认只显示自我介绍正文，代码以注释保留可恢复；顺带清理 useRouter/usePathname/handleTabChange 死代码（?tab=activity 直链访问逻辑保留）。发现既有隐患：activity 分支引用未定义变量 isMoment，一旦启用会 ReferenceError，暂不处理 | `XHBlogs/components/AboutClient.tsx` | 本次提交 | 关于页现在只有双头像+心电波形+「关于我和她」标题+正文，无 Tab |
| 11-30 12:45 | 修复 /about 路由 500/消失：上一步清理 Tab 切换器时删了 useRouter/usePathname 的 import，但漏删组件内的 `const router = useRouter()` / `const pathname = usePathname()` 两行声明，导致编译报错整页挂掉；删除残留声明后 /about 恢复 200 | `XHBlogs/components/AboutClient.tsx` | 本次提交 | 教训：删 import 必须同步删对应声明，改完立刻 curl 验证路由 |
| 11-30 12:48 | 开放局域网访问：start-website.bat 启动命令改为 `npm run dev -- -H 0.0.0.0`，本机 WLAN IP=10.25.62.198；重启 dev 服务器验证本机/局域网地址均 200；防火墙已有 node.exe 入站放行规则无需新增 | `start-website.bat` | 本次提交 | 手机需连同一 Wi-Fi（同 10.25.62.x 网段）；若路由器开了 AP 隔离则互相 ping 不通 |
| 11-30 12:53 | 修复手机局域网访问白屏：Next.js 16 dev 默认拦截非 localhost 来源的开发资源（日志可见 Blocked cross-origin request ... /_next/webpack-hmr）；next.config.ts 新增 allowedDevOrigins:["10.25.62.198"] 放行，需重启 dev 生效 | `XHBlogs/next.config.ts` | 本次提交 | 网络层其实已通（手机请求已达服务器 200），属框架安全策略而非防火墙/AP隔离 |
| 11-30 21:30 | 手机端导航改版：底部液态磨砂 Tab 上线（新增 `MobileTabBar.tsx`）——选中背景胶囊以 Web Animations API 五帧关键帧实现「拉长(距离自适应≤1.7x)→流过中间→收缩(0.82~1)→回弹(1.08)→归位」，520ms；材质 backdrop-blur(20px)+半透明白+靛蓝微光；两端 9px 内边距、iPhone 安全区适配(env(safe-area-inset-bottom))、body 手机端底部留 84px 防内容遮挡、resize/路由返回键自动对位。旧「侧边触发球+旋转转盘」停用，代码在 Git e7c2e4f 可恢复；Navbar.tsx 顺带清空 framer-motion 相关死代码。PC 端顶部导航不受影响；MobileBackButton(bottom-24) 与新 Tab(高76px) 不重叠 | `XHBlogs/components/MobileTabBar.tsx`(新增)、`XHBlogs/components/Navbar.tsx` | 本次提交 | 设计稿：mockups/liquid-tab-demo.html；五个路由实测 200 |
| 11-30 21:33 | 底部液态 Tab 增加全局滑动手势：手机端左右滑动屏幕、横向距离超过屏幕宽度一半(window.innerWidth×0.5)且以横向为主(|dx|≥|dy|×1.2)时，左滑切下一个 Tab、右滑切上一个，带液态胶囊动画 + SPA 路由跳转；多指触摸不追踪 | `XHBlogs/components/MobileTabBar.tsx` | 本次提交 | 待手机实测；已知潜在冲突：页面内横向轮播/滚动区（如最新文章轮播）长距离横滑也会触发切 Tab，若误触需加排除区 |
| 11-30 21:37 | 滑动切 Tab 升级为「整页跟手滑动」：新增 `PageSwipeContainer.tsx` 包裹 layout 的 children——手指横拖时页面内容实时 translateX 跟手（方向判定 12px 阈值、边缘橡皮筋阻尼 0.25），松手超半屏→当前页 240ms 滑出+路由切换+新页 260ms 从对侧滑入，不足半屏→280ms 回弹；空闲时清除 transform 避免 fixed 定位/原生滚动受影响；通过 CustomEvent(liquid-tab-move) 通知 MobileTabBar 播液态胶囊动画；Tab 栏上起始的触摸不拦截。原「松手才切」简化手势移除。竖向滚动不受影响（先判定滑动轴，纵向立即退出） | `XHBlogs/components/PageSwipeContainer.tsx`(新增)、`app/layout.tsx`、`components/MobileTabBar.tsx` | 本次提交 | 五路由 200；待手机实测跟手手感与横向轮播区冲突情况 |
| 11-30 21:45 | 导航栏定位与滑块联动定稿：① MobileTabBar 改为 createPortal 挂载到 document.body——脱离 PageSwipeContainer，position:fixed 始终钉在视口底部，祖先 transform 不再影响定位；② 滑动切页时导航栏本体不动，仅内部液态滑块跟随手指在当前/相邻 Tab 间按进度(|dx|/半屏)插值移动，松手超半屏→滑块从插值位置继续液态流向目标 Tab，不足半屏→带 1.06 倍微回弹弹回；③ 事件协议改为 page-swipe-drag/commit/cancel。修复过程中踩坑：createPortal 三元写法 `mounted && createPortal(...) : null` 语法错误导致全站 500，已改正为 `mounted ? ... : null`（教训：tsc --noEmit 秒定位） | `XHBlogs/components/MobileTabBar.tsx`、`XHBlogs/components/PageSwipeContainer.tsx` | 本次提交 | 五路由 200；tsc 报的 isMoment/MusicClient/SiteDashboard 均为历史遗留，与本次无关 |
| 11-30 21:55 | 修复液态滑块三个视觉缺陷（用户实测反馈）：① 拖拽插值 p 封顶 1 而提交阈值恰为半屏 → 松手时滑块已在终点、液态动画无位移过程（"前三个没有流向效果"），改为插值封顶 0.85 留 15% 路程给提交动画衔接；② liquidMove 混用视口绝对坐标(mid)与栏内相对坐标(x0/x1)，中段关键帧整体偏移≈13px（"切音乐整个导航栏右偏"），centerX 统一减去 bar 左缘换算；③ 硬编码 32px 补偿改为 pill.offsetWidth 实测，并新增边界钳制 clampTx——滑块拉长时不得越出导航栏左右缘（"最后一个也有问题"=切关于时伸出部分被裁切）。cancel/拖拽路径不受影响 | `XHBlogs/components/MobileTabBar.tsx` | 本次提交 | 五路由 200、tsc 新文件无报错；待手机复测 |
| 11-30 21:59 | 手机端禁用缩放：layout.tsx 新增 Viewport 导出（maximumScale=1 + userScalable=no），捏合缩放/双击放大不再触发，避免破坏整页滑动与液态 Tab 体验。自检：tsc 无新报错、页面实测输出 <meta name="viewport" content="...user-scalable=no"/>、三路由 200 | `XHBlogs/app/layout.tsx` | 本次提交 | 注意：iOS 无障碍策略下极少数场景仍可能强制缩放，属系统行为 |
| 11-30 22:02 | 按用户要求回退滑动切 Tab 全套功能，保留 ① 底部液态 Tab（点击切换版）② 禁止页面缩放（viewport）。具体：PageSwipeContainer 整体移出编译并归档至 components/_archive/PageSwipeContainer.tsx.txt（含跟手滑动/滑块插值/边界钳制等全部实验代码）；layout.tsx 恢复原始 children 包装；MobileTabBar 移除 page-swipe-* 事件监听与 pillDragX 插值逻辑，保留 Portal 钉底、坐标统一修复与边界钳制（纯 bug 修复，点击动画质量更稳）。自检：tsc 新改动零报错、五路由 200、viewport user-scalable=no 实测在 | `XHBlogs/app/layout.tsx`、`XHBlogs/components/MobileTabBar.tsx`、`_archive/PageSwipeContainer.tsx.txt` | 本次提交 | 滑动切 Tab 如将来重启，归档代码可直接复用 |
| 11-30 22:05 | 按用户要求回退到「侧边触发球 + 旋转转盘」导航版本：Navbar.tsx 从 Git e7c2e4f 原样恢复（framer-motion 拖拽球+转盘物理引擎全量回归）；MobileTabBar 移出编译并归档至 components/_archive/MobileTabBar.tsx.txt（液态 Tab 完整代码留底）。保留：禁止缩放 viewport、局域网 allowedDevOrigins、关于页 Tab 移除等非导航改动。自检：tsc 导航相关零报错、五路由 200、user-scalable=no 在 | `XHBlogs/components/Navbar.tsx`、`_archive/MobileTabBar.tsx.txt` | 本次提交 | 手机端导航回到原版交互 |
| 11-30 22:10 | 按用户要求重新实现底部液态磨砂 Tab（不用归档代码，全新编写）：MobileTabBar.tsx 重写——统一 measure() 坐标测量（栏内相对坐标）、五帧液态关键帧（拉长≤1.7x→中点→收缩→回弹）、边界钳制防首尾裁切、Portal 钉底、安全区适配、body 底部预留。Navbar.tsx 旧「触发球+转盘」整段停用（完整代码归档 _archive/NavbarMobileWheel.tsx.txt + Git e7c2e4f 双保险）。踩坑：JSX 注释不可嵌套（块内含 {/* */} 会提前闭合导致 500），改为抽档重建。自检：tsc 导航相关零报错（含空值防护）、五路由 200、viewport 保留 | `XHBlogs/components/MobileTabBar.tsx`(重写)、`Navbar.tsx`、`_archive/NavbarMobileWheel.tsx.txt` | 本次提交 | 仅点击切换，无滑动切页 |
| 11-30 22:16 | 按用户要求再次回退到「侧边触发球 + 旋转转盘」导航：Navbar.tsx 从 Git e7c2e4f 恢复；22:10 全新实现的 MobileTabBar 归档为 _archive/MobileTabBar.fresh.tsx.txt（与此前版本命名区分）。保留：禁缩放 viewport、局域网配置等非导航改动。自检：tsc 导航零报错、五路由 200、user-scalable=no 在 | `XHBlogs/components/Navbar.tsx`、`_archive/MobileTabBar.fresh.tsx.txt` | 本次提交 | 今日导航方案多次切换均已留底，可随时互切 |
| 11-30 22:38 | 手机端导航定稿：停用侧边触发球/旋转转盘，改为底部液态磨砂 Tab。① `Navbar.tsx` **PC 端一行未改**，仅用 `{false && (...)}` 包裹手机端整段（原代码零删改，改回 true 即恢复）；② 新建 `MobileTabBar.tsx`（按 `mockups/liquid-tab-demo.html` 重写）：createPortal 挂 body、五帧液态关键帧（拉长≤1.7x→流过中点→收缩0.82→回弹1.08→归位，520ms）、栏内相对坐标测量、边界钳制防首尾裁切、安全区适配、ResizeObserver 只在实际尺寸变化时重排；③ `layout.tsx` 挂载 Tab 并加 h-24 手机端占位；④ `next.config.ts` 关 devIndicators（开发浮标压住第一个 Tab）。踩坑：ResizeObserver 在 observe 后立即回调一次，起初把正在播放的液态动画打断成瞬移，改为尺寸比对后修复 | `XHBlogs/components/MobileTabBar.tsx`(新增)、`Navbar.tsx`、`app/layout.tsx`、`next.config.ts` | 60124e3 | 无头浏览器实测：胶囊 69.6→117.2（拉伸1.68x）→57.1→75.3→69.6，末位 Tab 右缘 360<366 不裁切；明暗两套截图核对；五路由 200；tsc 无新增报错 |
| 11-30 22:46 | 手机端主题切换补入口（此前只有 PC 顶栏有开关，手机用户无法切深浅色）：新增 `MobileThemeHotspot.tsx`——仅首页左上/右上两个 88×88 空白角生效，长按 600ms 切换并弹「深色/浅色模式」小提示，按下时有角落光斑反馈 + 12ms 震动；只认 `pointerType==='touch'`（PC 鼠标不响应），移动超 12px 或 pointercancel 即取消，`touch-pan-y` 保证不影响页面滚动，离开首页/切路由自动清零。**未采用「全页空白处任意长按」**：整页热区会吃掉原有链接与按钮点击 | `XHBlogs/components/MobileThemeHotspot.tsx`(新增)、`app/layout.tsx` | 9b51643 | 无头浏览器实测：短按不切换、左上长按切浅色、右上长按切深色、/about 热区数量 0；tsc 无新增报错 |
| 11-30 22:56 | 建立远端备份（此前 65 个提交全在本地单点，硬盘损坏即全丢）：`git remote add origin https://github.com/M00715/YouandMe.git`，首推 main 分支成功，HEAD 与 origin/main 一致（9b51643）。仓库为 Public，360 个跟踪文件、.git 16MB；推送前已扫描：无 .env、无硬编码 API Key、node_modules/.m2-repo/storage/target 均被忽略 | `.git/config`（远端配置，不入库） | 9b51643 | 需注意：仓库公开，siteConfig 内 QQ/微信/邮箱、seed.sql 内两个账号名对所有人可见；如需隐藏，GitHub 设置改 Private 即可，无需改 remote |
| 11-30 23:12 | 个人名片重设计**设计稿**（未改任何业务代码）：新建 `mockups/profile-card-demo.html`，三版方案各有手机 358px 与桌面通栏对照，可切深浅色、天数按相识日实时计算。A 心电连心（两侧头像+中间心电波形流光+天数压线上，复用关于页视觉语言）；B 交叠合照（头像轻微交叠+交叠处心跳徽章）；C 数字桥（巨大天数居中+两侧细线连头像）。另按用户要求确认：底部长条 `SiteDashboard`（时钟/系统运行天数/技术徽章）PC 与手机端都不需要，**待批准后删除** | `mockups/profile-card-demo.html`(新增) | 本次提交 | 设计结论：推荐 A；待用户给「选哪版」+「真实相识日」后实施；同步计划改造 ProfileCard.tsx、siteConfig 新增 metDate、移除 SiteDashboard |
| 12-01 13:00 | 手机端横向滑动切页上线（路线 B：相邻页占位 + 松手路由跳转）：新增 `PageSwipeContainer.tsx` 包裹 layout 的 children——横向手势跟手位移、拖动中从侧边滑入相邻页占位卡（磨砂卡+标题+骨架），松手位移 >22% 屏宽、或「速度>0.6px/ms 且位移>50px」则当前页滑出 → `router.push` → 新页从对侧滑入；首页右滑/末页左滑走 0.28 橡皮筋不越界；纵向滑动、`data-no-swipe` 区域（照片墙灯箱）、表单控件均不接管。踩坑：① `transform`/`will-change` 常驻会给页内 fixed 元素（照片墙灯箱）创建 containing block 导致定位错乱，改为只在拖拽与动画期间写入、静止时清空；② 预览层 transform 若写在 JSX style 上，会被 React 重渲染覆盖回初始值，改用 `useLayoutEffect` 命令式定位 | `XHBlogs/components/PageSwipeContainer.tsx`(新增)、`app/layout.tsx`、`app/photowall/PhotoWallClient.tsx` | 本次提交 | 实测：/ 左滑进 /timeline、再右滑回 /；纵向滑动与慢速小幅横滑均不误切；首页右滑、关于页左滑都留在原页；五路由 200；PC 端未绑定任何事件（无 will-change 容器）；tsc 无新增报错。**回退方式**：把 `PageSwipeContainer.tsx` 里的 `ENABLED` 改成 `false`，或用 Git 还原 `app/layout.tsx` 那三行 |
| 12-01 13:05 | 滑动切页改为「只滑内容层」：应你要求先试了真页面方案（相邻页用 `<iframe ?embed=1>` 预渲染真实页面，配 ChromeGate 屏蔽 iframe 内的底部 Tab/启动动画/背景），验证可行但被你判定不采用，已整体撤除（ChromeGate.tsx 已删，layout 恢复）。现方案：`PageSwipeContainer` 只对 layout 的内容层做 translate3d，背景是 layout 里的 fixed 层、完全不动，所以拖动时露出的是同一张壁纸，天然无缝；拖动中内容随位移线性淡出（最多 35%），松手超阈值则滑出 → `router.push` → 新页从对侧滑入并淡入。踩坑记录：iframe 方案下 `#app-mount-root` 依赖 SplashScreen 添加的 `splash-seen` 类才显示，屏蔽启动动画后整页 opacity:0，需手动补类 | `XHBlogs/components/PageSwipeContainer.tsx` | 本次提交 | 实测：左滑 /→/timeline→/photowall、右滑回退、点击 Tab 正常、五路由 200、PC 端无 iframe 无 transform、tsc 无新增报错 |
| 12-01 13:10 | 修复音乐板块接口失效：网易 `GET /api/song/detail/?id=&ids=[...]` 已被废弃（返回空响应，接口只剩 `[{id, error:"not_found"}]`，播放器显示「MUSIC AVAILABLE / 检查播放列表」）。改用 `POST /api/v3/song/detail`（body `c=[{"id":"xxx"}]`，form-urlencoded），字段从 `artists/album` 兼容到 `ar/al`（两套都留了兜底）；顺带补 `!detailRes.ok` 分支返回可读错误、`cache:'no-store'`。另修同一批报错里的 Gitalk：`gitalkConfig` 为空时曾请求 `api.github.com/repos///issues` 刷满 CORS 错误，评论组件现在在配置不全时直接不渲染，填全后自动恢复 | `XHBlogs/app/api/music/route.ts`、`components/Comments.tsx` | 本次提交 | 实测三首歌详情/歌词全部返回（云月谣/天上飞琼/故剑动君心）；音频元素 readyState=4、duration 160.6s、play() 后 currentTime 正常推进；/music、/about、/ 三页控制台错误从数十条降为 0；tsc 无新增报错 |
| 12-01 13:16 | 清理上游遗留：删除 `update.py` / `update.bat` / `UpdateLog.md`。原因：这是原作者的分支更新器，会从 XingHuisamaBlogs 拉「官方文件」覆盖本地程序文件——在本项目里等于主动抹掉我们改过的前端，且其依赖的官方仓库与本项目已经分叉。同时此前已把 `.idea/`（12 个文件）与 `.workbuddy/`、根目录临时 html 移出版本库/加入忽略 | `update.py`、`update.bat`、`UpdateLog.md`（均已删除） | 本次提交 | 可从 Git 历史（`802c484` 及之前）随时取回；README/README_en 里仍有指向这三个文件的升级说明，属原作者文档，待整体重写时一并处理 |
| 12-01 13:38 | 首页布局设计稿迭代：按你要求把方案 A 的「屋檐」去掉（删除手机/桌面两处屋顶 SVG 与光晕，顶部内边距 34/44px 收到 6/10px），并修正去屋檐后暴露的排布问题——桌面端 AMGY/Zhea 从「头像同行」改为「头像下方竖排」，中间块放宽到 340px、日期禁止换行，避免出现「AMGY 252天 Zhea」挤在一行的读序混乱；手机端两个头像下方补 11px 小字名字。同时确认方案 B 的**桌面端预览是坏的**（252 跑到顶部、波形被压成一条斜线、日期拆两行），暂不作为候选 | `mockups/home-layout-demo.html` | 本次提交 | 仅设计稿，未动任何业务代码；方案 A′ 桌面/手机两档均已截图核对 | 
| 12-01 13:44 | 方案 A 头像由圆形改为方形圆角（`.nest.sq .ava{border-radius:30%}`，仅作用于方案 A，B/C 保持圆形以便对比），并补内描边高光：圆角矩形头像与站内卡片、Tab 胶囊同为「圆角矩形」语言，不再出现「圆形头像 + 圆角卡片」两套形态并存；真实照片上框时方形裁切不丢四角 | `mockups/home-layout-demo.html` | 本次提交 | 仅设计稿；桌面 78px / 手机 64px 两档均已截图核对，无挤压 |
| 12-01 13:48 | 方案 A 头像细化为「头像框」形态（按你给的两张参考图）：外层渐变描边 + 内嵌图片，双色分工——左边 AMGY 紫环 `#7c3aed→#a855f7`、右边 Zhea 品红环 `#e11d48→#fb7185`。实现：`.nest.sq .ava` 用 `padding:8.5%` 当框厚，内层 `.in` 圆角按嵌套公式取 26%（= 外 30% − 框厚），否则内外角不平行会显脏；内层现为青绿渐变占位块，接真实照片时把 `.in` 换成 `<img>` 即可其余不动。外框渐变收成两段，避免原三段渐变右下角过亮像在发光 | `mockups/home-layout-demo.html` | 本次提交 | 仅设计稿；桌面 78px 框厚 6.6px / 手机 64px 框厚 5.4px，两档近景均已截图核对，无角部错位 |
