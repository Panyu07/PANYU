/* =========================================================
   메인 페이지: 배너 슬라이드(타자 효과), 미리보기 섹션
   ========================================================= */

/* ---------- 배너 슬라이드 ---------- */
(function heroSlider() {
    const slides = Array.from(document.querySelectorAll("#slides .slide"));
    const dotsBox = document.getElementById("slide-dots");
    const pauseBtn = document.getElementById("slide-pause");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DELAY = 7000;
    let current = 0;
    let timer = null;
    let typingTimer = null;
    let paused = reduceMotion;

    const dots = slides.map(function (slide, i) {
        const dot = el("button");
        dot.type = "button";
        dot.setAttribute("aria-label", (i + 1) + "번째 슬라이드");
        dot.addEventListener("click", function () { show(i); restart(); });
        dotsBox.appendChild(dot);
        return dot;
    });

    function typeText(slide) {
        const target = slide.querySelector(".typed");
        const text = "> " + slide.dataset.typed;
        clearInterval(typingTimer);
        if (reduceMotion) { target.textContent = text; return; }
        let i = 0;
        target.textContent = "";
        typingTimer = setInterval(function () {
            i++;
            target.textContent = text.slice(0, i);
            if (i >= text.length) clearInterval(typingTimer);
        }, 70);
    }

    function show(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
            const on = i === current;
            slide.classList.toggle("is-active", on);
            slide.setAttribute("aria-hidden", on ? "false" : "true");
            slide.querySelectorAll("a").forEach(function (a) { a.tabIndex = on ? 0 : -1; });
            dots[i].setAttribute("aria-current", on ? "true" : "false");
        });
        typeText(slides[current]);
    }

    function restart() {
        clearInterval(timer);
        if (!paused) timer = setInterval(function () { show(current + 1); }, DELAY);
    }

    document.getElementById("slide-prev").addEventListener("click", function () { show(current - 1); restart(); });
    document.getElementById("slide-next").addEventListener("click", function () { show(current + 1); restart(); });

    function setPaused(value) {
        paused = value;
        pauseBtn.textContent = paused ? "재생" : "일시정지";
        pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        restart();
    }
    pauseBtn.addEventListener("click", function () { setPaused(!paused); });

    show(0);
    setPaused(paused);
})();

/* ---------- 학과 한눈에 보기 ---------- */
(function stats() {
    const box = document.getElementById("home-stats");
    const uniqueCourses = new Set(COURSES.map(function (c) { return c.code; })).size;
    const pbl = new Set(COURSES.filter(function (c) { return c.method === "PBL"; }).map(function (c) { return c.code; })).size;
    const items = [
        [FACULTY.length, "명", "전임 교수"],
        [LABS.length, "개", "연구실"],
        [uniqueCourses, "과목", "전공 교과목"],
        [pbl, "과목", "PBL 프로젝트 수업"]
    ];
    items.forEach(function (item) {
        const card = el("div", "card stat");
        const num = el("div", "num", String(item[0]));
        num.appendChild(el("small", "", item[1]));
        card.appendChild(num);
        card.appendChild(el("div", "label", item[2]));
        box.appendChild(card);
    });
})();

/* ---------- 졸업작품 하이라이트 (최신 3개) ---------- */
(function works() {
    const box = document.getElementById("home-works");
    WORKS.slice(0, 3).forEach(function (w) {
        const card = document.createElement("a");
        card.className = "card work-card";
        card.href = "graduation.html";
        card.appendChild(el("div", "work-thumb", w.title));
        const info = el("div", "work-info");
        info.appendChild(el("span", "work-meta", w.year + " · " + w.field + " · " + w.team));
        info.appendChild(el("h3", "", w.title));
        info.appendChild(el("p", "", w.summary));
        card.appendChild(info);
        box.appendChild(card);
    });
})();

/* ---------- 학년별 대표 과목 ---------- */
(function years() {
    const box = document.getElementById("home-years");
    const picks = {
        1: ["컴퓨터프로그래밍Ⅰ", "웹프로그래밍 및 AI에이전트 활용", "이산수학"],
        2: ["데이터구조", "알고리즘", "데이터베이스"],
        3: ["운영체제", "인공지능", "소프트웨어프로젝트"],
        4: ["소프트웨어캡스톤디자인Ⅰ", "컴퓨터비전", "지능형소프트웨어"]
    };
    [1, 2, 3, 4].forEach(function (g) {
        const card = document.createElement("a");
        card.className = "card";
        card.href = "curriculum.html#grade-" + g;
        card.appendChild(el("span", "yr", g + "학년"));
        const ul = el("ul");
        picks[g].forEach(function (name) { ul.appendChild(el("li", "", name)); });
        card.appendChild(ul);
        box.appendChild(card);
    });
})();

/* ---------- 교수진 미리보기 ---------- */
(function profs() {
    const box = document.getElementById("home-profs");
    FACULTY.slice(0, 4).forEach(function (p) {
        const card = document.createElement("a");
        card.className = "card prof-mini";
        card.href = "faculty.html";
        card.appendChild(makeAvatar(p));
        card.appendChild(el("strong", "", p.name + " 교수"));
        card.appendChild(el("span", "", p.major || p.field));
        box.appendChild(card);
    });
})();

/* ---------- 소식: 공지 3개, 다가오는 일정 3개 ---------- */
(function news() {
    const noticeBox = document.getElementById("home-notices");
    NOTICES.filter(function (n) { return n.cat === "notice"; })
        .slice(0, 3)
        .forEach(function (n) {
            const li = el("li");
            const a = el("a", "", n.title);
            a.href = "notice.html#notice";
            li.appendChild(a);
            li.appendChild(el("span", "date", fmtDate(n.date)));
            noticeBox.appendChild(li);
        });

    const schedBox = document.getElementById("home-schedule");
    const list = upcomingSchedule(3);
    if (list.length === 0) {
        schedBox.appendChild(el("li", "", "예정된 일정이 없습니다."));
    }
    list.forEach(function (item) {
        const st = scheduleStatus(item);
        const li = el("li");
        const left = el("span");
        left.appendChild(el("span", "", item[2]));
        left.appendChild(document.createElement("br"));
        left.appendChild(el("span", "date", fmtPeriod(item[0], item[1])));
        li.appendChild(left);
        li.appendChild(el("span", "dday" + (st.kind === "now" ? " now" : ""), st.label));
        schedBox.appendChild(li);
    });
})();

/* ---------- 자주 묻는 질문 3개 ---------- */
(function faq() {
    const box = document.getElementById("home-faq");
    FAQS.slice(0, 3).forEach(function (f) {
        const d = el("details", "faq-item");
        d.appendChild(el("summary", "", f.q));
        d.appendChild(el("p", "answer", f.a));
        box.appendChild(d);
    });
})();
