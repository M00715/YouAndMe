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
