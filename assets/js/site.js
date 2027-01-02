(() => {
  "use strict";

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // The site still works when storage is unavailable or blocked.
      }
    },
  };

  const i18n = {
    en: {
      pageTitle: "MCSheng | Profile",
      metaDescription:
        "MCSheng's personal homepage: an OIer, competitive programmer, and C++ developer from China.",
      skipToContent: "Skip to content",
      brand: "MCSheng's Home",
      navAriaLabel: "Primary navigation",
      navAbout: "About",
      navWorks: "Works",
      navMoments: "Moments",
      navBlog: "Blog",
      blogPageTitle: "Blog | MCSheng",
      blogMetaDescription: "Notes, solutions, and formula derivations by MCSheng.",
      blogSubtitle: "Notes, solutions, and formula derivations.",
      blogPostsLabel: "posts",
      blogReadMore: "Read post",
      blogBack: "Back to blog",
      momentsPageTitle: "Moments | MCSheng",
      momentsMetaDescription: "Short updates, thoughts, and moments from MCSheng.",
      momentsTitle: "Moments",
      momentsSubtitle: "Some thoughts, shares, and fun little things",
      momentsCountOne: "moment",
      momentsCountMany: "moments",
      momentsLoadMore: "Load more",
      momentsEmpty: "No moments yet.",
      momentsRelatedPost: "Related post",
      momentsShareLabel: "Link",
      momentsImagesLabel: "Images attached to this moment",
      paginationLabel: "Pagination",
      paginationPrev: "Previous",
      paginationNext: "Next",
      menuOpenLabel: "Open navigation",
      menuCloseLabel: "Close navigation",
      langButtonText: "中文",
      langButtonAria: "Switch language to Chinese",
      themeToDark: "Switch to dark mode",
      themeToLight: "Switch to light mode",
      profileTagsLabel: "Profile highlights",
      tagChina: "China",
      tagSchool: "Guangzhou Zhixin High School",
      tagLanguage: "Simplified Chinese",
      tagMale: "Male",
      tagMbti: "ENFJ",
      tagCpp: "C++",
      tagOier: "OIer",
      infoTitle: "Quick facts",
      infoLocation: "China",
      infoLanguage: "C++",
      connect: "Connect",
      aboutTitle: "About Me",
      aboutDesc:
        "I'm an <strong>OIer</strong> — that stands for <em>Olympiad in Informatics</em>. I enjoy solving algorithmic problems, participating in programming contests, and continuously learning new things.",
      aboutTip:
        "<strong>Tip:</strong> OI refers to “Olympiad in Informatics.”",
      fromLabel: "From:",
      nativeLabel: "Native language:",
      languagesLabel: "Languages I use:",
      china: "China",
      simplifiedChinese: "Simplified Chinese",
      cpp: "C++",
      worksTitle: "My Works",
      worksCppGameDesc:
        "An OIer-made C++ console game collection — Dou Dizhu, Chinese Chess and Minesweeper, built with pure Win32 API and zero dependencies.",
      profilesTitle: "Where to Find Me",
      blogTitle: "Blog",
      emailTitle: "Email",
      ojTitle: "Online Judges",
      devTitle: "Development",
      socialTitle: "Social Media",
      thanks: "Thanks for visiting!",
      footerSource: "Source on GitHub",
      footerCredit: "Design adapted from",
      footerLicenses: "Credits & licenses",
      copyCode: "Copy",
      copiedCode: "Copied",
      copyCodeAria: "Copy code",
      copiedCodeAria: "Code copied",
    },
    zh: {
      pageTitle: "MCSheng | 个人主页",
      metaDescription:
        "MCSheng 的个人主页：来自中国的 OIer、算法竞赛选手和 C++ 开发者。",
      skipToContent: "跳到正文",
      brand: "MCSheng 的主页",
      navAriaLabel: "主导航",
      navAbout: "关于",
      navWorks: "作品",
      navMoments: "动态",
      navBlog: "博客",
      blogPageTitle: "博客 | MCSheng",
      blogMetaDescription: "MCSheng 的题解、学习笔记与公式推导。",
      blogSubtitle: "题解、学习笔记与公式推导。",
      blogPostsLabel: "篇文章",
      blogReadMore: "阅读全文",
      blogBack: "返回博客",
      momentsPageTitle: "动态 | MCSheng",
      momentsMetaDescription: "MCSheng 的简短近况、想法与生活瞬间。",
      momentsTitle: "动态",
      momentsSubtitle: "一些想法，分享和趣事",
      momentsCountOne: "条",
      momentsCountMany: "条",
      momentsLoadMore: "加载更多",
      momentsEmpty: "还没有动态。",
      momentsRelatedPost: "相关文章",
      momentsShareLabel: "链接",
      momentsImagesLabel: "这条动态的图片",
      paginationLabel: "分页导航",
      paginationPrev: "上一页",
      paginationNext: "下一页",
      menuOpenLabel: "打开导航",
      menuCloseLabel: "关闭导航",
      langButtonText: "EN",
      langButtonAria: "切换语言为英文",
      themeToDark: "切换到深色模式",
      themeToLight: "切换到浅色模式",
      profileTagsLabel: "个人标签",
      tagChina: "中国",
      tagSchool: "广州市执信中学",
      tagLanguage: "简体中文",
      tagMale: "男性",
      tagMbti: "ENFJ",
      tagCpp: "C++",
      tagOier: "OIer",
      infoTitle: "基本信息",
      infoLocation: "中国",
      infoLanguage: "C++",
      connect: "联系",
      aboutTitle: "关于我",
      aboutDesc:
        "我是一名 <strong>OIer</strong> —— 即 <em>信息学奥林匹克竞赛（Olympiad in Informatics）</em>选手。我喜欢解决算法问题、参加编程竞赛，并不断学习新知识。",
      aboutTip:
        "<strong>提示：</strong>OI 指的是“信息学奥林匹克竞赛”。",
      fromLabel: "来自：",
      nativeLabel: "母语：",
      languagesLabel: "常用语言：",
      china: "中国",
      simplifiedChinese: "简体中文",
      cpp: "C++",
      worksTitle: "我的作品",
      worksCppGameDesc:
        "OIer 自制的 C++ 控制台小游戏合集 —— 斗地主、中国象棋、扫雷，纯 Win32 API 实现，零依赖。",
      profilesTitle: "在哪里找到我",
      blogTitle: "博客",
      emailTitle: "邮箱",
      ojTitle: "在线评测",
      devTitle: "开发平台",
      socialTitle: "社交媒体",
      thanks: "感谢访问！",
      footerSource: "GitHub 源码",
      footerCredit: "设计借鉴自",
      footerLicenses: "致谢与许可",
      copyCode: "复制",
      copiedCode: "已复制",
      copyCodeAria: "复制代码",
      copiedCodeAria: "复制代码成功",
    },
  };

  const identities = {
    en: [
      { prefix: "I'm an ", label: "OIer" },
      { prefix: "I'm a ", label: "Competitive Programmer" },
      { prefix: "I'm an ", label: "Algorithm Enthusiast" },
      { prefix: "I'm a ", label: "C++ Developer" },
    ],
    zh: [
      { prefix: "我是一名 ", label: "OIer" },
      { prefix: "我是一名 ", label: "算法竞赛选手" },
      { prefix: "我是一名 ", label: "算法爱好者" },
      { prefix: "我是一名 ", label: "C++ 开发者" },
    ],
  };

  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storedTheme = storage.get("theme");
  const state = {
    theme:
      storedTheme === "light" || storedTheme === "dark"
        ? storedTheme
        : systemDark.matches
          ? "dark"
          : "light",
    lang: storage.get("lang") === "zh" ? "zh" : "en",
  };

  const langButton = document.getElementById("langButton");
  const themeButton = document.getElementById("themeButton");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const metaDescription = document.getElementById("metaDescription");
  const header = document.getElementById("siteHeader");
  const menuButton = document.getElementById("menuButton");
  const navLinks = document.getElementById("siteNav");
  const rolePrefixEl = document.getElementById("rolePrefix");
  const roleTextEl = document.getElementById("roleText");
  const timeTextEl = document.getElementById("localTime");
  const timeIconUse = document.getElementById("timeIconUse");
  const page = document.body.dataset.page || "home";
  const hasHomeIdentity = Boolean(rolePrefixEl && roleTextEl);
  const hasLocalTime = Boolean(timeTextEl && timeIconUse);

  let menuOpen = false;

  function applyTheme() {
    root.dataset.theme = state.theme;
    root.style.colorScheme = state.theme;

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", state.theme === "dark" ? "#1b1b1d" : "#ffffff");
    }

    const dict = i18n[state.lang];
    const label = state.theme === "dark" ? dict.themeToLight : dict.themeToDark;
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
  }

  function applyMenuLabel() {
    const dict = i18n[state.lang];
    const label = menuOpen ? dict.menuCloseLabel : dict.menuOpenLabel;
    menuButton.setAttribute("aria-label", label);
    menuButton.title = label;
  }

  function formatMomentDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    const locale = state.lang === "zh" ? "zh-CN" : "en-US";
    const datePart = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: state.lang === "zh" ? "long" : "short",
      day: "numeric",
    }).format(date);
    const timePart = new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
    return `${datePart} ${timePart}`;
  }

  function updateMomentText(dict) {
    if (page !== "moments") return;

    document.querySelectorAll("[data-moment-date]").forEach((element) => {
      const value = element.getAttribute("datetime");
      if (value) element.textContent = formatMomentDate(value);
    });

    document.querySelectorAll("[data-moment-count]").forEach((element) => {
      const count = Number(element.dataset.momentCount) || 0;
      const label =
        state.lang === "zh" || count !== 1 ? dict.momentsCountMany : dict.momentsCountOne;
      element.textContent = `${count} ${label}`;
    });
  }

  function applyLanguage() {
    const dict = i18n[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    if (page === "home") {
      document.title = dict.pageTitle;
      if (metaDescription) metaDescription.setAttribute("content", dict.metaDescription);
    } else if (page === "blog-index") {
      document.title = dict.blogPageTitle;
      if (metaDescription) metaDescription.setAttribute("content", dict.blogMetaDescription);
    } else if (page === "moments") {
      document.title = dict.momentsPageTitle;
      if (metaDescription) metaDescription.setAttribute("content", dict.momentsMetaDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = dict[element.dataset.i18n];
      if (typeof value === "string") {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((element) => {
      const value = dict[element.dataset.i18nHtml];
      if (typeof value === "string") {
        element.innerHTML = value;
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      const value = dict[element.dataset.i18nAriaLabel];
      if (typeof value === "string") {
        element.setAttribute("aria-label", value);
      }
    });

    updateMomentText(dict);
    langButton.setAttribute("aria-label", dict.langButtonAria);
    langButton.title = dict.langButtonAria;
    refreshCopyButtons();
    applyMenuLabel();
    applyTheme();
  }

  function refreshCopyButtons() {
    const dict = i18n[state.lang];
    document.querySelectorAll(".code-copy").forEach((button) => {
      const copied = button.dataset.copied === "true";
      const label = copied ? dict.copiedCode : dict.copyCode;
      const description = copied ? dict.copiedCodeAria : dict.copyCodeAria;
      button.textContent = label;
      button.setAttribute("aria-label", description);
      button.title = description;
    });
  }

  async function copyCodeText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Copy command was rejected");
  }

  function setMenuOpen(open) {
    menuOpen = open;
    navLinks.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    applyMenuLabel();
  }

  let identityIndex = 0;
  let identityText = "";
  let identityDeleting = false;
  let identityTimer = 0;

  function currentIdentity() {
    const list = identities[state.lang];
    return list[identityIndex % list.length];
  }

  function paintIdentity() {
    if (!hasHomeIdentity) return;
    const identity = currentIdentity();
    rolePrefixEl.textContent = identity.prefix;
    roleTextEl.textContent = identityText;
  }

  function scheduleIdentity(delay) {
    window.clearTimeout(identityTimer);
    identityTimer = window.setTimeout(tickIdentity, delay);
  }

  function tickIdentity() {
    if (!hasHomeIdentity) return;
    const { label } = currentIdentity();

    if (reducedMotion.matches) {
      identityDeleting = false;
      identityText = label;
      paintIdentity();
      return;
    }

    if (!identityDeleting && identityText.length < label.length) {
      identityText = label.slice(0, identityText.length + 1);
      paintIdentity();
      scheduleIdentity(140);
    } else if (!identityDeleting) {
      identityDeleting = true;
      scheduleIdentity(1200);
    } else if (identityText.length > 0) {
      identityText = label.slice(0, identityText.length - 1);
      paintIdentity();
      scheduleIdentity(80);
    } else {
      identityDeleting = false;
      identityIndex = (identityIndex + 1) % identities[state.lang].length;
      scheduleIdentity(300);
    }
  }

  function initializeIdentity() {
    if (!hasHomeIdentity) return;
    window.clearTimeout(identityTimer);
    identityIndex = 0;
    identityDeleting = false;
    const first = currentIdentity();

    if (reducedMotion.matches) {
      identityText = first.label;
      paintIdentity();
      return;
    }

    // The server-rendered first identity is already complete; start by holding
    // it briefly, then cycle through the remaining identities.
    identityText = first.label;
    identityDeleting = true;
    paintIdentity();
    scheduleIdentity(1200);
  }

  function resetIdentity() {
    if (!hasHomeIdentity) return;
    window.clearTimeout(identityTimer);
    identityIndex = 0;
    identityDeleting = false;
    const first = currentIdentity();
    rolePrefixEl.textContent = first.prefix;
    identityText = "";
    roleTextEl.textContent = "";

    if (reducedMotion.matches) {
      identityText = first.label;
      paintIdentity();
      return;
    }

    scheduleIdentity(120);
  }

  function updateLocalTime() {
    if (!hasLocalTime) return;
    // The site owner's time zone is fixed at UTC+08:00 (Asia/Shanghai).
    const shanghai = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const hours = shanghai.getUTCHours();
    const hour = String(hours).padStart(2, "0");
    const minute = String(shanghai.getUTCMinutes()).padStart(2, "0");
    timeTextEl.textContent = `${hour}:${minute} (UTC+08:00)`;

    const daylight = hours >= 6 && hours < 18;
    timeIconUse.setAttribute("href", daylight ? "assets/icons.svg#icon-sun" : "assets/icons.svg#icon-moon");
  }

  langButton.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    storage.set("lang", state.lang);
    applyLanguage();
    if (hasHomeIdentity) resetIdentity();
  });

  themeButton.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    storage.set("theme", state.theme);
    applyTheme();
  });

  systemDark.addEventListener("change", (event) => {
    const savedTheme = storage.get("theme");
    if (savedTheme === "light" || savedTheme === "dark") return;
    state.theme = event.matches ? "dark" : "light";
    applyTheme();
  });

  reducedMotion.addEventListener("change", (event) => {
    if (!hasHomeIdentity) return;
    window.clearTimeout(identityTimer);
    if (event.matches) {
      identityDeleting = false;
      identityText = currentIdentity().label;
      paintIdentity();
    } else {
      identityDeleting = true;
      identityText = currentIdentity().label;
      paintIdentity();
      scheduleIdentity(1200);
    }
  });

  menuButton.addEventListener("click", () => {
    setMenuOpen(!menuOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (menuOpen && event.target instanceof Node && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
    if (event.matches && menuOpen) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && hasLocalTime) {
      updateLocalTime();
    }
  });

  document.addEventListener("click", async (event) => {
    const button =
      event.target instanceof Element ? event.target.closest(".code-copy") : null;
    if (!button) return;
    const code = button.closest(".code-window")?.querySelector("pre code");
    if (!code) return;

    try {
      await copyCodeText(code.textContent || "");
      button.dataset.copied = "true";
      refreshCopyButtons();
      window.clearTimeout(button.copyResetTimer);
      button.copyResetTimer = window.setTimeout(() => {
        delete button.dataset.copied;
        refreshCopyButtons();
      }, 1600);
    } catch {
      delete button.dataset.copied;
      refreshCopyButtons();
    }
  });

  applyLanguage();
  if (hasHomeIdentity) initializeIdentity();
  if (hasLocalTime) {
    updateLocalTime();
    window.setInterval(updateLocalTime, 30000);
  }
})();
