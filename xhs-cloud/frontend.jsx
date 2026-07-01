import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════════════════
   XHS-CLOUD  ·  REDESIGNED FRONTEND  v2
   Editorial-Warm Aesthetic · Desktop-First · Real API
   ═══════════════════════════════════════════════════════════ */

/* ── 0. DESIGN SYSTEM ── */
const T = {
  coral: "#E8453C",
  coralDeep: "#C7322A",
  coralSoft: "#FFF0EE",
  coralMid: "#FFD6D2",
  cream: "#FAF8F5",
  creamDark: "#F0EDE8",
  sidebar: "#1B1B2F",
  sidebarHover: "#262640",
  sidebarText: "rgba(255,255,255,0.55)",
  sidebarActive: "#FFFFFF",
  t1: "#1A1A1A",
  t2: "#5A5A5A",
  t3: "#9A9A9A",
  t4: "#C4C4C4",
  white: "#FFFFFF",
  ok: "#1DB954",
  warn: "#FF8C00",
  err: "#E53935",
  info: "#2979FF",
  sh: "0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)",
  shH: "0 4px 12px rgba(0,0,0,0.06), 0 12px 36px rgba(0,0,0,0.08)",
  r: "16px",
  rS: "10px",
  rL: "24px",
};

/* ── 1. GLOBAL STYLES ── */
const GID = "xhs-v2";
if (typeof document !== "undefined" && !document.getElementById(GID)) {
  const s = document.createElement("style");
  s.id = GID;
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Noto+Serif+SC:wght@400;500;600;700;900&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased}
    body{overflow-x:hidden}
    ::-webkit-scrollbar{width:5px}
    ::-webkit-scrollbar-thumb{background:#d8d4cf;border-radius:3px}
    ::-webkit-scrollbar-thumb:hover{background:#bbb5ad}
    ::selection{background:${T.coralMid};color:${T.coralDeep}}
    @keyframes grain{0%,100%{transform:translate(0,0)}10%{transform:translate(-2%,-3%)}30%{transform:translate(3%,2%)}50%{transform:translate(-1%,3%)}70%{transform:translate(2%,-2%)}90%{transform:translate(-3%,1%)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes pulse-soft{0%,100%{opacity:1}50%{opacity:.6}}
    input,textarea,button{font-family:inherit}
  `;
  document.head.appendChild(s);
}

/* ── 2. API LAYER ── */
const API_BASE = "http://localhost:8080";
const api = {
  _token: null,
  setToken(v) { this._token = v; },
  async _fetch(path, opts = {}) {
    const h = { ...(opts.headers || {}) };
    if (this._token) h["Authorization"] = this._token;
    if (opts.body && !(opts.body instanceof FormData)) h["Content-Type"] = "application/json";
    try {
      const r = await fetch(`${API_BASE}${path}`, { ...opts, headers: h });
      const json = await r.json();
      return { ok: r.ok, status: r.status, ...json };
    } catch (e) {
      return { ok: false, code: 0, message: "网络请求失败: " + e.message, data: null };
    }
  },
  sendCode(phone) { return this._fetch(`/user/auth/sendCode?phone=${encodeURIComponent(phone)}`, { method: "POST" }); },
  login(phone, code) { return this._fetch(`/user/auth/login?phone=${encodeURIComponent(phone)}&code=${encodeURIComponent(code)}`, { method: "POST" }); },
  getUserInfo() { return this._fetch("/user/info"); },
  getFeed(p = 1, s = 10) { return this._fetch(`/post/feed?pageNo=${p}&pageSize=${s}`); },
  publishNote(d) { return this._fetch("/post/publish", { method: "POST", body: JSON.stringify(d) }); },
  uploadFile(f) { const fd = new FormData(); fd.append("file", f); return this._fetch("/oss/upload", { method: "POST", body: fd }); },
  likeNote(id) { return this._fetch(`/interaction/like/${id}`, { method: "POST" }); },
};

/* ── 3. MOCK DATA ── */
const COVERS = [
  { from:"#FF6B6B", to:"#FF8E8E", emoji:"🌸" },
  { from:"#A29BFE", to:"#C4BFFF", emoji:"🎨" },
  { from:"#DDA15E", to:"#E8C48A", emoji:"☕" },
  { from:"#FECA57", to:"#FFE08A", emoji:"🐱" },
  { from:"#55EFC4", to:"#88F5D8", emoji:"💪" },
  { from:"#74B9FF", to:"#9DD1FF", emoji:"🏙️" },
  { from:"#FAB1A0", to:"#FCCABD", emoji:"🍰" },
  { from:"#636E72", to:"#8B9599", emoji:"📱" },
  { from:"#00CEC9", to:"#55DDD9", emoji:"🌊" },
  { from:"#FD79A8", to:"#FE9FBE", emoji:"🧴" },
  { from:"#6BCB77", to:"#93DB9C", emoji:"🥗" },
  { from:"#E17055", to:"#EA9480", emoji:"📸" },
];
const AUTHORS = [
  { userId:1001, nickname:"一只大番茄", avatar:"🍅" },
  { userId:1002, nickname:"旅行的鱼", avatar:"🐟" },
  { userId:1003, nickname:"咖啡日记", avatar:"☕" },
  { userId:1004, nickname:"城市漫步者", avatar:"🚶" },
  { userId:1005, nickname:"料理小能手", avatar:"👩‍🍳" },
  { userId:1006, nickname:"穿搭日志", avatar:"👗" },
  { userId:1007, nickname:"猫咪管家", avatar:"🐱" },
  { userId:1008, nickname:"健身打卡", avatar:"💪" },
];
const NOTES = [
  { noteId:1, title:"春日樱花季｜武汉最美赏樱地图全攻略", summary:"整理了武汉八大赏樱胜地，每一个都美到窒息。周末约上好友，去感受春天的气息吧…", type:1, createTime:"2026-06-10 14:30", h:248, cover:COVERS[0], likes:3842, comments:256, author:AUTHORS[0], tags:["旅行","武汉","樱花"] },
  { noteId:2, title:"极简穿搭｜一周不重样的通勤look", summary:"基础款也能穿出高级感，分享我的一周穿搭方案，每一件都是百搭单品…", type:1, createTime:"2026-06-11 09:15", h:326, cover:COVERS[1], likes:5621, comments:489, author:AUTHORS[5], tags:["穿搭","通勤","极简"] },
  { noteId:3, title:"手冲咖啡入门｜从选豆到冲泡全指南", summary:"零基础也能做出咖啡馆级别的手冲，关键在于水温和研磨度的把控…", type:1, createTime:"2026-06-12 16:40", h:196, cover:COVERS[2], likes:2109, comments:134, author:AUTHORS[2], tags:["咖啡","手冲","入门"] },
  { noteId:4, title:"猫咪日常｜橘猫的减肥之路（第3周）", summary:"我家橘座又胖了两斤，开始了漫长的减肥计划。今天分享它的健康食谱…", type:1, createTime:"2026-06-13 11:20", h:284, cover:COVERS[3], likes:8932, comments:723, author:AUTHORS[6], tags:["猫咪","日常","萌宠"] },
  { noteId:5, title:"居家健身｜30分钟全身燃脂训练计划", summary:"不去健身房也能练出好身材，跟着这套动作做，高效燃脂不是梦…", type:1, createTime:"2026-06-14 08:00", h:218, cover:COVERS[4], likes:4567, comments:312, author:AUTHORS[7], tags:["健身","居家","燃脂"] },
  { noteId:6, title:"上海探店｜藏在弄堂里的宝藏咖啡馆", summary:"这家店我找了半小时，但喝到第一口就觉得值了。老板是个有故事的人…", type:1, createTime:"2026-06-14 15:30", h:302, cover:COVERS[5], likes:1876, comments:98, author:AUTHORS[3], tags:["探店","上海","咖啡"] },
  { noteId:7, title:"零失败烘焙｜巴斯克芝士蛋糕教程", summary:"只需四种食材，搅一搅烤一烤，好吃到原地转圈圈。新手也能完美复刻…", type:1, createTime:"2026-06-15 10:00", h:260, cover:COVERS[6], likes:6234, comments:567, author:AUTHORS[4], tags:["烘焙","甜品","芝士"] },
  { noteId:8, title:"数码好物分享｜提升效率的桌面神器", summary:"这些桌面好物让我的工作效率直接翻倍，每一件都用了半年以上…", type:1, createTime:"2026-06-15 13:45", h:206, cover:COVERS[7], likes:3210, comments:245, author:AUTHORS[0], tags:["数码","效率","桌面"] },
  { noteId:9, title:"三亚旅行攻略｜人均3k玩转五天四晚", summary:"详细的三亚五天四晚行程，包含吃住行全部花费明细，省钱又好玩…", type:1, createTime:"2026-06-15 18:00", h:348, cover:COVERS[8], likes:9102, comments:834, author:AUTHORS[1], tags:["旅行","三亚","攻略"] },
  { noteId:10, title:"护肤心得｜敏感肌的修复之路", summary:"烂脸三个月终于修复好了，分享我的完整护肤流程和踩过的坑…", type:1, createTime:"2026-06-16 07:30", h:228, cover:COVERS[9], likes:7654, comments:621, author:AUTHORS[5], tags:["护肤","敏感肌","修复"] },
  { noteId:11, title:"减脂餐合集｜好吃不胖的一日三餐", summary:"减脂不等于饿肚子，这些菜谱让你吃饱还能瘦，附详细热量计算…", type:1, createTime:"2026-06-16 12:00", h:272, cover:COVERS[10], likes:4321, comments:398, author:AUTHORS[4], tags:["减脂","美食","菜谱"] },
  { noteId:12, title:"手机摄影技巧｜拍出电影感的日常", summary:"用手机也能拍出大片既视感，关键是构图、光线和后期调色的配合…", type:1, createTime:"2026-06-16 16:30", h:292, cover:COVERS[11], likes:5678, comments:432, author:AUTHORS[3], tags:["摄影","手机","技巧"] },
];
const CATS = ["推荐","穿搭","美食","旅行","美妆","家居","健身","数码","萌宠","摄影","科技","读书"];

/* ── 4. SVG ICONS ── */
const Ic = ({ d, size=20, color="currentColor", fill="none", sw=1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICO = {
  home: <><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></>,
  compass: <><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  msg: <><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></>,
  user: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  heart: <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>,
  heartF: <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>,
  search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  back: <polyline points="15 18 9 12 15 6"/>,
  send: <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
  img: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></>,
  comment: <><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></>,
  share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></>,
  bookmark: <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>,
  clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
  check: <polyline points="20 6 9 17 4 12"/>,
  close: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
  flame: <><path d="M12 22c-4.97 0-9-2.69-9-6 0-3 2-5 4-7 0 3 2 4 3 4-1-3 1-7 4-9 0 3 3 5 3 5s3-1 3-5c2 2 4 4 4 7 0 3.31-4.03 6-9 6z"/></>,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.32 9c.26.6.86 1 1.51 1H21a2 2 0 010 4h-.09c-.65 0-1.25.4-1.51 1z"/></>,
  logout: <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  wifi: <><path d="M5 12.55a11 11 0 0114.08 0"/><path d="M1.42 9a16 16 0 0121.16 0"/><path d="M8.53 16.11a6 6 0 016.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></>,
  alert: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
};

/* ── 5. TOAST ── */
let _toast = null;
const ToastHost = () => {
  const [m, setM] = useState(null);
  useEffect(() => { _toast = (msg) => { setM(msg); setTimeout(() => setM(null), 2800); }; }, []);
  return (
    <AnimatePresence>{m && (
      <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}}
        style={{position:"fixed",top:48,left:"50%",transform:"translateX(-50%)",zIndex:99999,
          background:"rgba(26,26,26,0.88)",color:"#fff",padding:"10px 28px",borderRadius:32,
          fontSize:13,fontWeight:500,backdropFilter:"blur(16px)",display:"flex",alignItems:"center",gap:8,
          whiteSpace:"nowrap",boxShadow:"0 8px 32px rgba(0,0,0,0.18)",fontFamily:"Outfit, sans-serif"}}>
        <Ic d={ICO.check} size={15} color={T.ok} sw={2.5}/>{m}
      </motion.div>
    )}</AnimatePresence>
  );
};
const toast = (m) => _toast && _toast(m);

/* ── 6. HELPERS ── */
const fmtNum = (n) => n >= 10000 ? `${(n/10000).toFixed(1)}w` : n >= 1000 ? `${(n/1000).toFixed(1)}k` : String(n);

/* ═══════════════════════════════════════════════
   7. SIDEBAR (Desktop Navigation)
   ═══════════════════════════════════════════════ */
const Sidebar = ({ active, onChange, user, onLogout }) => {
  const items = [
    { key:"home", label:"首页", icon:ICO.home },
    { key:"explore", label:"发现", icon:ICO.compass },
    { key:"trending", label:"热门", icon:ICO.flame },
    { key:"messages", label:"消息", icon:ICO.msg, badge:3 },
  ];
  const bottomItems = [
    { key:"profile", label:"我的主页", icon:ICO.user },
    { key:"favorites", label:"收藏", icon:ICO.bookmark },
    { key:"settings", label:"设置", icon:ICO.settings },
  ];

  return (
    <div style={{
      width:220, minHeight:"100vh", background:T.sidebar, padding:"28px 0 20px",
      display:"flex", flexDirection:"column", position:"fixed", left:0, top:0, bottom:0, zIndex:40,
      borderRight:"1px solid rgba(255,255,255,0.06)",
    }}>
      {/* Logo */}
      <div style={{ padding:"0 22px", marginBottom:36 }}>
        <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{duration:0.6}}
          style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{
            width:36,height:36,borderRadius:12,
            background:`linear-gradient(135deg,${T.coral},#FF8A80)`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,
            boxShadow:`0 4px 16px ${T.coral}44`,
          }}>📕</div>
          <div>
            <div style={{fontSize:17,fontWeight:800,color:"#FFF",fontFamily:"Outfit,sans-serif",letterSpacing:-0.5}}>
              xhs-cloud
            </div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",fontWeight:500,letterSpacing:0.5,marginTop:1}}>
              MICROSERVICE PLATFORM
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main nav */}
      <div style={{padding:"0 10px",flex:1}}>
        <div style={{fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.2)",padding:"0 14px",marginBottom:8,letterSpacing:1.5,textTransform:"uppercase"}}>
          导航
        </div>
        {items.map((item,i) => (
          <motion.button key={item.key}
            initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{delay:i*0.06,duration:0.4}}
            onClick={() => onChange(item.key)}
            style={{
              width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 14px",
              borderRadius:12,border:"none",cursor:"pointer",marginBottom:2,textAlign:"left",
              background:active===item.key?"rgba(232,69,60,0.18)":"transparent",
              color:active===item.key?"#FFF":"rgba(255,255,255,0.5)",
              transition:"all .2s",fontSize:14,fontWeight:active===item.key?600:400,
              fontFamily:"Outfit, sans-serif",position:"relative",
            }}>
            <Ic d={item.icon} size={19} color={active===item.key?T.coral:"rgba(255,255,255,0.4)"} fill={active===item.key?T.coral:"none"} sw={active===item.key?2:1.8}/>
            {item.label}
            {item.badge && (
              <span style={{
                position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",
                background:T.coral,color:"#FFF",fontSize:10,fontWeight:700,
                padding:"2px 7px",borderRadius:10,minWidth:18,textAlign:"center",
              }}>{item.badge}</span>
            )}
          </motion.button>
        ))}

        {/* Publish button */}
        <motion.button
          initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} transition={{delay:0.3,duration:0.4}}
          whileHover={{scale:1.02}} whileTap={{scale:0.98}}
          onClick={() => onChange("publish")}
          style={{
            width:"calc(100% - 8px)",margin:"16px 4px 0",padding:"12px 0",border:"none",
            borderRadius:12,cursor:"pointer",fontSize:14,fontWeight:700,color:"#FFF",
            background:`linear-gradient(135deg,${T.coral},#FF6B5A)`,
            boxShadow:`0 4px 20px ${T.coral}40`,
            display:"flex",alignItems:"center",justifyContent:"center",gap:8,
            fontFamily:"Outfit, sans-serif",letterSpacing:0.3,
          }}>
          <Ic d={ICO.plus} size={18} color="#FFF" sw={2.5}/>
          发布笔记
        </motion.button>

        {/* Divider */}
        <div style={{height:1,background:"rgba(255,255,255,0.06)",margin:"20px 14px 16px"}}/>
        <div style={{fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.2)",padding:"0 14px",marginBottom:8,letterSpacing:1.5,textTransform:"uppercase"}}>
          个人
        </div>

        {bottomItems.map((item) => (
          <button key={item.key} onClick={() => onChange(item.key)}
            style={{
              width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 14px",
              borderRadius:12,border:"none",cursor:"pointer",marginBottom:2,textAlign:"left",
              background:active===item.key?"rgba(232,69,60,0.18)":"transparent",
              color:active===item.key?"#FFF":"rgba(255,255,255,0.5)",
              transition:"all .2s",fontSize:13,fontWeight:active===item.key?600:400,
              fontFamily:"Outfit, sans-serif",
            }}>
            <Ic d={item.icon} size={18} color={active===item.key?T.coral:"rgba(255,255,255,0.4)"}/>
            {item.label}
          </button>
        ))}
      </div>

      {/* User card */}
      <div style={{padding:"0 14px",marginTop:"auto"}}>
        <div style={{
          padding:"14px 16px",borderRadius:14,
          background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.06)",
        }}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
            <div style={{
              width:36,height:36,borderRadius:"50%",
              background:`linear-gradient(135deg,${T.coralSoft},${T.coralMid})`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,
            }}>{user?.avatar||"👤"}</div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:"#FFF",fontFamily:"Outfit,sans-serif"}}>
                {user?.nickname||"用户"}
              </div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:1}}>
                ID: {user?.userId}
              </div>
            </div>
          </div>
          <button onClick={onLogout} style={{
            width:"100%",padding:"7px 0",border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:8,background:"transparent",color:"rgba(255,255,255,0.45)",
            fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,
            fontFamily:"Outfit,sans-serif",transition:"all .2s",
          }}>
            <Ic d={ICO.logout} size={14} color="rgba(255,255,255,0.4)"/>
            退出登录
          </button>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   8. TOP HEADER BAR
   ═══════════════════════════════════════════════ */
const TopBar = ({ cat, setCat, onSearch }) => {
  const [query, setQuery] = useState("");
  return (
    <div style={{
      position:"sticky",top:0,zIndex:30,
      background:"rgba(250,248,245,0.88)",backdropFilter:"blur(20px)",
      borderBottom:"1px solid rgba(0,0,0,0.05)",
    }}>
      {/* Search + actions row */}
      <div style={{padding:"14px 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{
          display:"flex",alignItems:"center",background:T.white,borderRadius:28,
          padding:"10px 20px",flex:1,maxWidth:480,
          boxShadow:"0 1px 4px rgba(0,0,0,0.04)",border:"1px solid rgba(0,0,0,0.06)",
        }}>
          <Ic d={ICO.search} size={16} color={T.t4}/>
          <input value={query} onChange={e=>{setQuery(e.target.value);onSearch&&onSearch(e.target.value);}}
            placeholder="搜索笔记、用户、话题..."
            style={{border:"none",outline:"none",background:"transparent",padding:"0 12px",
              fontSize:13,color:T.t1,flex:1,fontFamily:"Outfit,sans-serif"}}/>
          {query && (
            <button onClick={()=>{setQuery("");onSearch&&onSearch("");}}
              style={{border:"none",background:"none",cursor:"pointer",padding:2}}>
              <Ic d={ICO.close} size={14} color={T.t4}/>
            </button>
          )}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12,marginLeft:20}}>
          <motion.button whileTap={{scale:0.9}} style={{
            width:38,height:38,borderRadius:"50%",border:"1px solid rgba(0,0,0,0.06)",
            background:T.white,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
          }}>
            <Ic d={ICO.bell} size={17} color={T.t2}/>
          </motion.button>
          <motion.button whileTap={{scale:0.9}} style={{
            width:38,height:38,borderRadius:"50%",border:"1px solid rgba(0,0,0,0.06)",
            background:T.white,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
          }}>
            <Ic d={ICO.msg} size={17} color={T.t2}/>
          </motion.button>
        </div>
      </div>

      {/* Category tabs */}
      <div style={{padding:"0 32px 10px",overflowX:"auto",display:"flex",gap:4}}>
        {CATS.map(c => (
          <button key={c} onClick={()=>setCat(c)} style={{
            padding:"7px 18px",borderRadius:20,border:"none",cursor:"pointer",
            fontSize:13,fontWeight:cat===c?600:400,whiteSpace:"nowrap",
            background:cat===c?T.coral:T.white,
            color:cat===c?"#FFF":T.t2,
            boxShadow:cat===c?`0 2px 12px ${T.coral}30`:"0 1px 3px rgba(0,0,0,0.04)",
            transition:"all .25s",fontFamily:"Outfit,sans-serif",
          }}>{c}</button>
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   9. NOTE CARD
   ═══════════════════════════════════════════════ */
const NoteCard = ({ note, onClick, idx }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{opacity:0,y:28}} animate={{opacity:1,y:0}}
      transition={{duration:0.5,delay:idx*0.035,ease:[0.22,1,0.36,1]}}
      onClick={()=>onClick(note)}
      onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      whileHover={{y:-5}}
      style={{
        background:T.white,borderRadius:T.r,overflow:"hidden",cursor:"pointer",
        boxShadow:hovered?T.shH:T.sh,transition:"box-shadow .3s",
        breakInside:"avoid",marginBottom:14,
        border:"1px solid rgba(0,0,0,0.04)",
      }}>
      {/* Cover */}
      <div style={{
        height:note.h||220,position:"relative",overflow:"hidden",
        background:`linear-gradient(145deg, ${note.cover?.from||"#ccc"} 0%, ${note.cover?.to||"#eee"} 100%)`,
      }}>
        {/* Emoji decoration */}
        <div style={{
          position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:(note.h||220)>280?72:52,opacity:0.18,
          transform:hovered?"scale(1.1) rotate(5deg)":"scale(1) rotate(0)",
          transition:"transform .4s ease",
        }}>{note.cover?.emoji||"📷"}</div>

        {/* Subtle grain overlay */}
        <div style={{
          position:"absolute",inset:0,opacity:0.03,
          backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}/>

        {/* Tags */}
        <div style={{position:"absolute",bottom:10,left:10,display:"flex",gap:4,flexWrap:"wrap"}}>
          {(note.tags||[]).slice(0,2).map(t=>(
            <span key={t} style={{
              background:"rgba(0,0,0,0.32)",color:"#FFF",padding:"3px 10px",
              borderRadius:12,fontSize:10,fontWeight:500,backdropFilter:"blur(8px)",
              letterSpacing:0.3,
            }}>#{t}</span>
          ))}
        </div>

        {/* Hover overlay */}
        <motion.div animate={{opacity:hovered?1:0}} style={{
          position:"absolute",inset:0,background:"rgba(0,0,0,0.08)",
          display:"flex",alignItems:"flex-end",justifyContent:"flex-end",padding:10,
        }}>
          <div style={{
            background:"rgba(255,255,255,0.9)",borderRadius:20,padding:"5px 12px",
            fontSize:11,fontWeight:600,color:T.t1,display:"flex",alignItems:"center",gap:4,
            backdropFilter:"blur(8px)",
          }}>
            <Ic d={ICO.eye} size={13} color={T.t2}/> {fmtNum((note.likes||0)*3)}
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div style={{padding:"12px 14px 14px"}}>
        <h3 style={{
          fontSize:14,fontWeight:600,color:T.t1,lineHeight:1.45,marginBottom:10,
          overflow:"hidden",textOverflow:"ellipsis",
          display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",
          fontFamily:"'Noto Serif SC', serif",letterSpacing:0.2,
        }}>{note.title}</h3>

        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{
              width:24,height:24,borderRadius:"50%",
              background:`linear-gradient(135deg,${T.coralSoft},${T.coralMid})`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,
            }}>{note.author?.avatar||"👤"}</div>
            <span style={{fontSize:11,color:T.t3,fontWeight:500,maxWidth:72,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
              {note.author?.nickname||"匿名"}
            </span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:4}}>
            <Ic d={ICO.heart} size={13} color={T.t4} sw={1.8}/>
            <span style={{fontSize:11,color:T.t4,fontWeight:500}}>{fmtNum(note.likes||0)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════
   10. FEED PAGE (Waterfall Layout)
   ═══════════════════════════════════════════════ */
const FeedPage = ({ onNoteClick, user }) => {
  const [cat,setCat] = useState("推荐");
  const [notes,setNotes] = useState(NOTES);
  const [loading,setLoading] = useState(false);
  const [searchQ,setSearchQ] = useState("");

  const loadFeed = useCallback(async () => {
    setLoading(true);
    const r = await api.getFeed(1,12);
    if (r.code===200 && r.data?.records?.length>0) {
      setNotes(r.data.records.map((item,i) => ({
        ...item,
        h: NOTES[i%NOTES.length].h,
        cover: COVERS[i%COVERS.length],
        likes: item.likes || Math.floor(Math.random()*5000),
        comments: item.comments || Math.floor(Math.random()*300),
        tags: NOTES[i%NOTES.length].tags,
        author: item.author || AUTHORS[i%AUTHORS.length],
      })));
    }
    setLoading(false);
  },[]);

  useEffect(()=>{ loadFeed(); },[]);

  const filtered = searchQ
    ? notes.filter(n => n.title.includes(searchQ) || (n.tags||[]).some(t=>t.includes(searchQ)))
    : notes;

  return (
    <div>
      <TopBar cat={cat} setCat={setCat} onSearch={setSearchQ}/>
      <div style={{padding:"20px 28px 80px",maxWidth:1200}}>
        {/* Waterfall grid */}
        <div style={{columnCount:3,columnGap:16}}>
          {filtered.map((note,i) => <NoteCard key={note.noteId||i} note={note} idx={i} onClick={onNoteClick}/>)}
        </div>
        {filtered.length===0 && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} style={{textAlign:"center",padding:"80px 20px"}}>
            <div style={{fontSize:56,marginBottom:16,animation:"float 3s ease-in-out infinite"}}>🔍</div>
            <p style={{fontSize:16,fontWeight:600,color:T.t2,fontFamily:"'Noto Serif SC',serif"}}>没有找到相关笔记</p>
            <p style={{fontSize:13,color:T.t3,marginTop:6}}>换个关键词试试吧</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   11. NOTE DETAIL
   ═══════════════════════════════════════════════ */
const NoteDetail = ({ note, onBack, user }) => {
  const [liked,setLiked] = useState(false);
  const [likeCount,setLikeCount] = useState(note.likes||0);
  const [heartAnim,setHeartAnim] = useState(false);
  const [cmtText,setCmtText] = useState("");

  const handleLike = async () => {
    if(!liked) {
      const r = await api.likeNote(note.noteId);
      if(r.code===200&&r.data){setLiked(true);setLikeCount(r.data.likeCount);toast("点赞成功");}
      else if(r.message?.includes("已点过赞")){toast(r.message);setLiked(true);}
      else{setLiked(true);setLikeCount(c=>c+1);}
      setHeartAnim(true);setTimeout(()=>setHeartAnim(false),600);
    } else {setLiked(false);setLikeCount(c=>c-1);}
  };

  return (
    <motion.div initial={{opacity:0,x:40}} animate={{opacity:1,x:0}} exit={{opacity:0,x:40}}
      transition={{duration:0.4,ease:[0.22,1,0.36,1]}} style={{minHeight:"100vh",background:T.cream}}>
      {/* Top bar */}
      <div style={{position:"sticky",top:0,zIndex:50,background:"rgba(250,248,245,0.9)",backdropFilter:"blur(20px)",
        borderBottom:"1px solid rgba(0,0,0,0.05)",padding:"12px 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <motion.button whileTap={{scale:0.88}} onClick={onBack}
          style={{border:"none",background:T.white,borderRadius:"50%",width:38,height:38,cursor:"pointer",
            display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          <Ic d={ICO.back} size={18} color={T.t1}/>
        </motion.button>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:`linear-gradient(135deg,${T.coralSoft},${T.coralMid})`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{note.author?.avatar||"👤"}</div>
          <span style={{fontSize:14,fontWeight:600,color:T.t1,fontFamily:"Outfit,sans-serif"}}>{note.author?.nickname||"用户"}</span>
          <button style={{border:`1.5px solid ${T.coral}`,background:"transparent",color:T.coral,
            borderRadius:20,padding:"5px 16px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Outfit,sans-serif"}}>关注</button>
        </div>
        <motion.button whileTap={{scale:0.9}} style={{border:"none",background:T.white,borderRadius:"50%",
          width:38,height:38,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          <Ic d={ICO.share} size={17} color={T.t2}/>
        </motion.button>
      </div>

      <div style={{maxWidth:780,margin:"0 auto",padding:"0 32px 120px"}}>
        {/* Cover */}
        <div onDoubleClick={handleLike} style={{
          height:420,borderRadius:T.rL,marginTop:20,overflow:"hidden",position:"relative",cursor:"pointer",
          background:`linear-gradient(145deg, ${note.cover?.from||"#ccc"}, ${note.cover?.to||"#eee"})`,
        }}>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:100,opacity:0.15,transform:"rotate(-5deg)"}}>{note.cover?.emoji||"📷"}</div>
          <AnimatePresence>
            {heartAnim&&(
              <motion.div initial={{scale:0,opacity:1}} animate={{scale:[0,1.5,1],opacity:[1,1,0.85]}}
                exit={{opacity:0,scale:0.5}} transition={{duration:0.45}}
                style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
                <svg width="96" height="96" viewBox="0 0 24 24" fill={T.coral} stroke="none">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Title */}
        <motion.h1 initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.15}}
          style={{fontSize:24,fontWeight:700,color:T.t1,marginTop:28,lineHeight:1.4,
            fontFamily:"'Noto Serif SC',serif",letterSpacing:0.3}}>{note.title}</motion.h1>

        {/* Tags */}
        <div style={{display:"flex",gap:8,marginTop:14,flexWrap:"wrap"}}>
          {(note.tags||[]).map(t=>(
            <span key={t} style={{background:T.coralSoft,color:T.coral,padding:"5px 14px",borderRadius:16,fontSize:12,fontWeight:500}}>#{t}</span>
          ))}
        </div>

        {/* Content */}
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
          style={{marginTop:24,fontSize:15,color:T.t2,lineHeight:1.9,fontFamily:"'Noto Serif SC',serif"}}>
          <p>{note.summary}</p>
          <p style={{marginTop:14}}>
            这是一篇关于{(note.tags||[])[0]||"生活"}的详细分享。在这个快节奏的时代，我们总是在寻找那些能让生活变得更美好的小确幸。
            希望通过这篇笔记，能够给你带来一些灵感和启发。
          </p>
        </motion.div>

        {/* Meta */}
        <div style={{display:"flex",alignItems:"center",gap:12,marginTop:20}}>
          <Ic d={ICO.clock} size={14} color={T.t4}/>
          <span style={{fontSize:12,color:T.t4,fontWeight:500}}>{note.createTime||"刚刚"}</span>
          <span style={{fontSize:12,color:T.t4,display:"flex",alignItems:"center",gap:4}}>
            <Ic d={ICO.eye} size={14} color={T.t4}/> {fmtNum(Math.floor((note.likes||0)*3.2))}浏览
          </span>
        </div>

        <div style={{height:1,background:"rgba(0,0,0,0.06)",margin:"28px 0"}}/>

        {/* Comments */}
        <h3 style={{fontSize:17,fontWeight:700,color:T.t1,marginBottom:20,fontFamily:"'Noto Serif SC',serif"}}>
          评论 {note.comments||0}
        </h3>
        {[
          {avatar:"🌸",name:"小樱",text:"太棒了！已经收藏了，周末就去打卡~",time:"2小时前",likes:23},
          {avatar:"🎨",name:"画画的baby",text:"图片拍得好美呀，请问用什么相机拍的？",time:"5小时前",likes:8},
          {avatar:"🏃",name:"跑步达人",text:"上周也去了，确实很不错，推荐大家试试！",time:"1天前",likes:45},
        ].map((c,i)=>(
          <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.3+i*0.08}}
            style={{display:"flex",gap:14,marginBottom:22,alignItems:"flex-start"}}>
            <div style={{width:38,height:38,borderRadius:"50%",background:T.creamDark,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{c.avatar}</div>
            <div style={{flex:1}}>
              <span style={{fontSize:13,fontWeight:600,color:T.t2,fontFamily:"Outfit,sans-serif"}}>{c.name}</span>
              <p style={{fontSize:14,color:T.t1,marginTop:5,lineHeight:1.6}}>{c.text}</p>
              <div style={{display:"flex",alignItems:"center",gap:18,marginTop:8}}>
                <span style={{fontSize:11,color:T.t4,fontWeight:500}}>{c.time}</span>
                <span style={{fontSize:11,color:T.t4,cursor:"pointer",display:"flex",alignItems:"center",gap:4,fontWeight:500}}>
                  <Ic d={ICO.heart} size={12} color={T.t4}/> {c.likes}
                </span>
                <span style={{fontSize:11,color:T.t4,cursor:"pointer",fontWeight:500}}>回复</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bottom action bar */}
      <div style={{position:"fixed",bottom:0,left:220,right:0,zIndex:50,
        background:"rgba(250,248,245,0.92)",backdropFilter:"blur(20px)",
        borderTop:"1px solid rgba(0,0,0,0.05)",padding:"12px 32px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",maxWidth:780,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",flex:1,background:T.white,borderRadius:28,
            padding:"10px 20px",marginRight:20,boxShadow:"0 1px 4px rgba(0,0,0,0.04)",border:"1px solid rgba(0,0,0,0.06)"}}>
            <input value={cmtText} onChange={e=>setCmtText(e.target.value)} placeholder="说点什么..."
              style={{border:"none",outline:"none",background:"transparent",fontSize:13,color:T.t1,flex:1,fontFamily:"Outfit,sans-serif"}}/>
            <Ic d={ICO.send} size={16} color={cmtText?T.coral:T.t4}/>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:24}}>
            <motion.button whileTap={{scale:0.75}} onClick={handleLike}
              style={{border:"none",background:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
              <motion.div animate={liked?{scale:[1,1.35,1]}:{}} transition={{duration:0.3}}>
                <Ic d={liked?ICO.heartF:ICO.heart} size={23} color={liked?T.coral:T.t2} fill={liked?T.coral:"none"} sw={liked?0:1.8}/>
              </motion.div>
              <span style={{fontSize:11,color:liked?T.coral:T.t3,fontWeight:600,fontFamily:"Outfit,sans-serif"}}>
                {fmtNum(likeCount)}
              </span>
            </motion.button>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer"}}>
              <Ic d={ICO.bookmark} size={23} color={T.t2}/>
              <span style={{fontSize:11,color:T.t3,fontWeight:500}}>收藏</span>
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer"}}>
              <Ic d={ICO.comment} size={23} color={T.t2}/>
              <span style={{fontSize:11,color:T.t3,fontWeight:500}}>{note.comments||0}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════
   12. PUBLISH PAGE
   ═══════════════════════════════════════════════ */
const PublishPage = ({ onBack, onDone, user }) => {
  const [title,setTitle] = useState("");
  const [content,setContent] = useState("");
  const [images,setImages] = useState([]);
  const [tags,setTags] = useState([]);
  const [tagIn,setTagIn] = useState("");
  const [pub,setPub] = useState(false);
  const fileRef = useRef(null);

  const addImg = () => {
    if(images.length>=9) return;
    const c = COVERS[images.length%COVERS.length];
    setImages([...images,{id:Date.now(),color:c.from,url:`https://dummyimage.com/600x400/${c.from.slice(1)}/fff&text=xhs-${images.length+1}`}]);
  };
  const handleFile = async (e) => {
    const f = e.target.files?.[0]; if(!f) return;
    const r = await api.uploadFile(f);
    setImages([...images,{id:Date.now(),color:COVERS[images.length%COVERS.length].from,url:r.code===200?r.data?.url:`https://dummyimage.com/600x400/FF6B6B/fff&text=${f.name}`}]);
  };
  const addTag = () => { if(tagIn.trim()&&tags.length<5){setTags([...tags,tagIn.trim()]);setTagIn("");} };
  const handlePub = async () => {
    if(!title.trim()||!content.trim()||images.length===0) return;
    setPub(true);
    const r = await api.publishNote({title,content,type:1,mediaUrls:images.map(i=>i.url)});
    if(r.code===200){toast(`发布成功! noteId=${r.data?.noteId||"OK"}`);onDone();}
    else{toast(r.message||"发布失败");}
    setPub(false);
  };
  const can = title.trim()&&content.trim()&&images.length>0&&!pub;

  return (
    <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} exit={{opacity:0,y:30}}
      transition={{duration:0.4}} style={{minHeight:"100vh",background:T.cream}}>
      <div style={{position:"sticky",top:0,zIndex:50,background:"rgba(250,248,245,0.9)",backdropFilter:"blur(20px)",
        borderBottom:"1px solid rgba(0,0,0,0.05)",padding:"14px 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <motion.button whileTap={{scale:0.9}} onClick={onBack}
          style={{border:"none",background:"none",cursor:"pointer",fontSize:14,color:T.t2,fontWeight:500}}>取消</motion.button>
        <span style={{fontSize:16,fontWeight:700,color:T.t1,fontFamily:"'Noto Serif SC',serif"}}>发布笔记</span>
        <motion.button whileTap={{scale:0.95}} onClick={handlePub} disabled={!can}
          style={{border:"none",background:can?`linear-gradient(135deg,${T.coral},#FF6B5A)`:"#E0D8D2",
            color:"#FFF",borderRadius:22,padding:"9px 24px",fontSize:13,fontWeight:600,cursor:can?"pointer":"default",
            boxShadow:can?`0 4px 16px ${T.coral}30`:"none",fontFamily:"Outfit,sans-serif"}}>
          {pub?"发布中...":"发布"}
        </motion.button>
      </div>

      <div style={{maxWidth:720,margin:"0 auto",padding:"24px 32px"}}>
        {/* Images */}
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:24}}>
          {images.map((img,i)=>(
            <motion.div key={img.id} initial={{scale:0}} animate={{scale:1}} style={{
              width:100,height:100,borderRadius:T.rS,overflow:"hidden",position:"relative",
              background:`linear-gradient(135deg,${img.color},${img.color}88)`,
            }}>
              <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,opacity:0.25}}>📷</div>
              <motion.button whileTap={{scale:0.8}} onClick={()=>setImages(images.filter((_,j)=>j!==i))}
                style={{position:"absolute",top:4,right:4,width:22,height:22,borderRadius:"50%",
                  background:"rgba(0,0,0,0.5)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Ic d={ICO.close} size={12} color="#FFF"/>
              </motion.button>
            </motion.div>
          ))}
          {images.length<9&&(
            <>
              <motion.button whileTap={{scale:0.95}} onClick={addImg} style={{
                width:100,height:100,borderRadius:T.rS,border:`2px dashed ${T.t4}`,background:T.white,
                cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4}}>
                <Ic d={ICO.plus} size={24} color={T.t4}/><span style={{fontSize:10,color:T.t4}}>添加图片</span>
              </motion.button>
              <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleFile}/>
              <motion.button whileTap={{scale:0.95}} onClick={()=>fileRef.current?.click()} style={{
                width:100,height:100,borderRadius:T.rS,border:`2px dashed ${T.t4}`,background:T.white,
                cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4}}>
                <Ic d={ICO.img} size={24} color={T.t4}/><span style={{fontSize:10,color:T.t4}}>上传文件</span>
              </motion.button>
            </>
          )}
        </div>

        {/* Title */}
        <input value={title} onChange={e=>setTitle(e.target.value.slice(0,20))} placeholder="填写标题（最多20字）" maxLength={20}
          style={{width:"100%",border:"none",outline:"none",fontSize:22,fontWeight:700,color:T.t1,
            padding:"14px 0",borderBottom:"1px solid rgba(0,0,0,0.08)",background:"transparent",
            fontFamily:"'Noto Serif SC',serif"}}/>
        <div style={{textAlign:"right",fontSize:11,color:T.t4,marginTop:4,fontWeight:500}}>{title.length}/20</div>

        {/* Content */}
        <textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="分享你的生活、经验和想法..."
          rows={8} style={{width:"100%",border:"none",outline:"none",fontSize:15,color:T.t1,
            padding:"14px 0",lineHeight:1.9,resize:"none",background:"transparent",
            fontFamily:"'Noto Serif SC',serif"}}/>

        {/* Tags */}
        <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginTop:8}}>
          {tags.map(t=>(
            <motion.span key={t} initial={{scale:0}} animate={{scale:1}} onClick={()=>setTags(tags.filter(x=>x!==t))}
              style={{background:T.coralSoft,color:T.coral,padding:"5px 14px",borderRadius:14,fontSize:12,fontWeight:500,cursor:"pointer"}}>#{t} ✕</motion.span>
          ))}
          {tags.length<5&&(
            <div style={{display:"flex",alignItems:"center",gap:4}}>
              <input value={tagIn} onChange={e=>setTagIn(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addTag();}}}
                placeholder="添加话题" maxLength={10}
                style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:14,padding:"5px 12px",fontSize:12,outline:"none",width:84,background:T.white}}/>
              <button onClick={addTag} style={{border:"none",background:"none",color:T.coral,fontSize:20,cursor:"pointer",lineHeight:1,fontWeight:300}}>+</button>
            </div>
          )}
        </div>

        {/* API hint */}
        <div style={{marginTop:28,padding:"16px 20px",background:T.white,borderRadius:T.r,fontSize:12,color:T.t3,lineHeight:1.8,
          border:"1px solid rgba(0,0,0,0.04)"}}>
          <p style={{fontWeight:600,marginBottom:6,color:T.t2}}>📡 接口信息</p>
          <p>POST /post/publish → @Transactional 写入 t_note + t_note_media</p>
          <p>图片上传: POST /oss/upload → 返回 mediaUrl</p>
          <p>请求体: {`{ title, content, type:1, mediaUrls: [...] }`}</p>
        </div>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════
   13. LOGIN PAGE
   ═══════════════════════════════════════════════ */
const LoginPage = ({ onLogin }) => {
  const [phone,setPhone] = useState("");
  const [code,setCode] = useState("");
  const [sent,setSent] = useState(false);
  const [cd,setCd] = useState(0);
  const [loading,setLoading] = useState(false);
  const [err,setErr] = useState("");
  const [online, setOnline] = useState(null);

  useEffect(()=>{if(cd<=0)return;const t=setTimeout(()=>setCd(c=>c-1),1000);return()=>clearTimeout(t);},[cd]);
  useEffect(()=>{
    fetch(`${API_BASE}/user/auth/sendCode`,{method:"POST",mode:"no-cors"}).then(()=>setOnline(true)).catch(()=>setOnline(false));
    const t=setTimeout(()=>{setOnline(o=>o===null?false:o);},4000);
    return()=>clearTimeout(t);
  },[]);

  const handleSend = async()=>{
    if(phone.length!==11)return;setErr("");
    if(online){const r=await api.sendCode(phone);if(!r.ok){setErr(r.message||"发送失败");return;}}
    setSent(true);setCd(60);toast("验证码已发送");
  };
  const handleLogin = async()=>{
    if(phone.length!==11||code.length<4)return;setLoading(true);setErr("");
    if(online){
      const r=await api.login(phone,code);
      if(r.code===200&&r.data?.tokenValue){
        api.setToken(r.data.tokenValue);
        const info=await api.getUserInfo();
        onLogin({userId:r.data.loginId,token:r.data.tokenValue,
          nickname:info?.data?.userId?`用户${info.data.userId}`:`用户${r.data.loginId}`,avatar:"🍅"});
        toast("登录成功");
      }else{setErr(r.message||"登录失败");}
    }else{
      await new Promise(r=>setTimeout(r,500));
      onLogin({userId:Math.abs(phone.split("").reduce((a,c)=>a+c.charCodeAt(0),0))%100000,
        token:"mock-token",nickname:"一只大番茄",avatar:"🍅"});
      toast("登录成功 (离线演示)");
    }
    setLoading(false);
  };
  const can=phone.length===11&&code.length>=4&&!loading;

  return (
    <div style={{minHeight:"100vh",background:T.cream,display:"flex",alignItems:"center",justifyContent:"center",
      padding:"24px",position:"relative",overflow:"hidden",fontFamily:"Outfit,sans-serif"}}>
      {/* Decorative */}
      <div style={{position:"absolute",top:-120,right:-80,width:380,height:380,borderRadius:"50%",
        background:`radial-gradient(circle,${T.coralSoft},transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:-80,left:-60,width:280,height:280,borderRadius:"50%",
        background:"radial-gradient(circle,#EDE9FE,transparent 70%)",pointerEvents:"none"}}/>

      <motion.div initial={{opacity:0,y:36}} animate={{opacity:1,y:0}} transition={{duration:0.8,ease:[0.22,1,0.36,1]}}
        style={{width:"100%",maxWidth:440,position:"relative",zIndex:1}}>

        {/* Connection badge */}
        <div style={{textAlign:"center",marginBottom:14}}>
          <span style={{display:"inline-flex",alignItems:"center",gap:6,padding:"5px 16px",borderRadius:24,fontSize:11,fontWeight:600,
            background:online===true?`${T.ok}12`:online===false?`${T.warn}12`:`${T.info}12`,
            color:online===true?T.ok:online===false?T.warn:T.info}}>
            <Ic d={online===true?ICO.wifi:online===false?ICO.alert:ICO.trending} size={12}
              color={online===true?T.ok:online===false?T.warn:T.info} sw={2.5}/>
            {online===true?"已连接 Gateway :8080":online===false?"离线模式 · 模拟数据":"检测连接中..."}
          </span>
        </div>

        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:40}}>
          <motion.div animate={{y:[0,-8,0]}} transition={{duration:3.5,repeat:Infinity,ease:"easeInOut"}}
            style={{fontSize:52,marginBottom:10}}>📕</motion.div>
          <h1 style={{fontSize:32,fontWeight:800,color:T.t1,letterSpacing:-1,fontFamily:"Outfit,sans-serif"}}>xhs-cloud</h1>
          <p style={{fontSize:13,color:T.t3,marginTop:6,fontWeight:400,letterSpacing:0.5}}>
            Spring Boot 3.0.2 · Spring Cloud 2022 · Sa-Token
          </p>
        </div>

        {/* Card */}
        <div style={{background:T.white,borderRadius:T.rL,padding:"36px 32px 28px",
          boxShadow:"0 16px 56px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.03)",
          border:"1px solid rgba(0,0,0,0.04)"}}>
          <h2 style={{fontSize:22,fontWeight:700,color:T.t1,marginBottom:4,fontFamily:"'Noto Serif SC',serif"}}>欢迎回来</h2>
          <p style={{fontSize:13,color:T.t3,marginBottom:28}}>使用手机号登录你的小红书账号</p>

          <div style={{marginBottom:16}}>
            <label style={{fontSize:11,fontWeight:600,color:T.t2,marginBottom:6,display:"block",letterSpacing:0.5,textTransform:"uppercase"}}>手机号</label>
            <div style={{display:"flex",alignItems:"center",border:"1.5px solid rgba(0,0,0,0.1)",borderRadius:T.r,padding:"0 16px",background:T.cream}}>
              <span style={{fontSize:14,color:T.t3,marginRight:8,fontWeight:500}}>+86</span>
              <div style={{width:1,height:20,background:"rgba(0,0,0,0.08)"}}/>
              <input value={phone} onChange={e=>{setPhone(e.target.value.replace(/\D/g,"").slice(0,11));setErr("");}}
                placeholder="请输入手机号" maxLength={11}
                style={{flex:1,border:"none",outline:"none",padding:"14px 12px",fontSize:15,color:T.t1,background:"transparent",
                  letterSpacing:phone.length>0?1.5:0,fontWeight:500}}/>
            </div>
          </div>

          <div style={{marginBottom:24}}>
            <label style={{fontSize:11,fontWeight:600,color:T.t2,marginBottom:6,display:"block",letterSpacing:0.5,textTransform:"uppercase"}}>验证码</label>
            <div style={{display:"flex",alignItems:"center",border:"1.5px solid rgba(0,0,0,0.1)",borderRadius:T.r,padding:"0 16px",background:T.cream}}>
              <input value={code} onChange={e=>{setCode(e.target.value.replace(/\D/g,"").slice(0,6));setErr("");}}
                placeholder="请输入验证码" maxLength={6}
                style={{flex:1,border:"none",outline:"none",padding:"14px 0",fontSize:15,color:T.t1,background:"transparent",
                  letterSpacing:code.length>0?8:0,fontWeight:500}}/>
              <button onClick={handleSend} disabled={phone.length!==11||cd>0}
                style={{border:"none",background:"none",color:cd>0?T.t4:T.coral,fontSize:13,fontWeight:600,
                  cursor:cd>0?"default":"pointer",whiteSpace:"nowrap",padding:"6px 0 6px 12px"}}>
                {cd>0?`${cd}s`:sent?"重新发送":"获取验证码"}
              </button>
            </div>
          </div>

          <AnimatePresence>{err&&(
            <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}
              style={{color:T.err,fontSize:12,marginBottom:12,padding:"8px 14px",background:`${T.err}08`,borderRadius:10,fontWeight:500}}>{err}</motion.div>
          )}</AnimatePresence>

          {online===false&&sent&&(
            <div style={{fontSize:11,color:T.warn,marginBottom:12,padding:"8px 14px",background:`${T.warn}08`,borderRadius:10,lineHeight:1.6}}>
              后端离线中：输入任意4位以上数字即可体验前端界面。
            </div>
          )}

          <motion.button whileHover={{scale:can?1.01:1}} whileTap={{scale:can?0.98:1}}
            onClick={handleLogin} disabled={!can}
            style={{width:"100%",padding:"15px 0",border:"none",borderRadius:T.r,
              background:can?`linear-gradient(135deg,${T.coral},#FF6B5A)`:"#E0D8D2",
              color:"#FFF",fontSize:16,fontWeight:700,cursor:can?"pointer":"default",
              boxShadow:can?`0 6px 28px ${T.coral}35`:"none",
              transition:"all .25s",letterSpacing:2,fontFamily:"Outfit,sans-serif"}}>
            {loading?"登录中...":"登  录"}
          </motion.button>

          <p style={{fontSize:11,color:T.t4,textAlign:"center",marginTop:16,lineHeight:1.6}}>
            登录即表示同意 <span style={{color:T.coral,cursor:"pointer"}}>用户协议</span> 和 <span style={{color:T.coral,cursor:"pointer"}}>隐私政策</span>
          </p>
        </div>

        <div style={{textAlign:"center",marginTop:24,opacity:0.35}}>
          <p style={{fontSize:10,color:T.t3,fontFamily:"Outfit,monospace",letterSpacing:0.5}}>
            POST /user/auth/sendCode → Redis 5min | POST /user/auth/login → Sa-Token
          </p>
        </div>
      </motion.div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   14. ROOT APP
   ═══════════════════════════════════════════════ */
export default function XHSCloudV2() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [selectedNote, setSelectedNote] = useState(null);

  const handleLogin = (u) => setUser(u);
  const handleLogout = () => { setUser(null); api.setToken(null); setPage("home"); };
  const handleNoteClick = (note) => { setSelectedNote(note); setPage("detail"); };
  const handleSidebar = (key) => {
    if (key === "publish") setPage("publish");
    else setPage("home");
  };

  if (!user) return <><ToastHost/><LoginPage onLogin={handleLogin}/></>;

  return (
    <div style={{display:"flex",minHeight:"100vh",background:T.cream,fontFamily:"Outfit, sans-serif"}}>
      <ToastHost/>
      <Sidebar active={page==="publish"?"publish":"home"} onChange={handleSidebar} user={user} onLogout={handleLogout}/>

      <div style={{flex:1,marginLeft:220,minHeight:"100vh",position:"relative"}}>
        <AnimatePresence mode="wait">
          {(page==="home")&&(
            <motion.div key="feed" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
              <FeedPage onNoteClick={handleNoteClick} user={user}/>
            </motion.div>
          )}
          {page==="detail"&&selectedNote&&(
            <motion.div key="detail" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
              <NoteDetail note={selectedNote} onBack={()=>setPage("home")} user={user}/>
            </motion.div>
          )}
          {page==="publish"&&(
            <motion.div key="publish">
              <PublishPage onBack={()=>setPage("home")} onDone={()=>setPage("home")} user={user}/>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
