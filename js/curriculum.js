/* =========================================================
   교육과정: 이수체계도 지도
   - 처음엔 1학년이 크게 보이고, 학년 버튼으로 옆으로 이동
   - "전체 학년 보기"를 누르면 화면이 멀어지며(줌 아웃) 4년 전체가 보임
   - 과목을 누르면 교과목 해설서 팝업
   ========================================================= */
(function curriculumPage() {
    const viewport = document.getElementById("curri-viewport");
    const map = document.getElementById("curri-map");
    const buttons = Array.from(document.querySelectorAll(".curri-toolbar .chip"));
    const dialog = document.getElementById("course-dialog");
    const dTab = document.getElementById("course-d-tab");
    const dBody = document.getElementById("course-d-body");
    const PAD = 24;          // .curri-map의 padding
    const MAX_SCALE = 1.5;   // 한 학년을 볼 때 최대 확대 배율
    let view = "1";          // "1"~"4" 또는 "all"

    setupDialog(dialog);

    /* ---------- 지도 만들기 ---------- */
    const semCols = [];
    const heads = [];
    [1, 2, 3, 4].forEach(function (g) {
        const head = el("button", "grade-head", g + "학년");
        heads.push(head);
        head.type = "button";
        head.style.gridColumn = (g * 2 - 1) + " / span 2";
        head.addEventListener("click", function () { setView(String(g)); });
        map.appendChild(head);

        [1, 2].forEach(function (s) {
            const col = el("div", "sem-col");
            col.style.gridColumn = String((g - 1) * 2 + s);
            col.dataset.grade = String(g);
            col.appendChild(el("div", "sem-label", s + "학기"));

            COURSES.filter(function (c) { return c.g === g && c.s === s; }).forEach(function (c) {
                const card = el("button", "course");
                card.type = "button";
                card.appendChild(el("span", "c-name", c.name));
                card.appendChild(el("span", "c-credit", c.credit + "학점"));
                card.setAttribute("aria-label", c.name + ", " + c.credit + "학점, 해설서 보기");
                card.addEventListener("click", function () { openCourse(c); });
                col.appendChild(card);
            });
            map.appendChild(col);
            semCols.push(col);
        });
    });

    /* ---------- 카메라(이동·확대) ---------- */
    function bottomOf(cols) {
        return Math.max.apply(null, cols.map(function (c) { return c.offsetTop + c.offsetHeight; })) + PAD;
    }

    function update() {
        const vw = viewport.clientWidth;
        let left, width, height, scale;

        if (view === "all") {
            left = 0;
            width = map.offsetWidth;
            height = bottomOf(semCols);
            scale = Math.min(1, vw / width);
        } else {
            const g = Number(view);
            const cols = semCols.slice((g - 1) * 2, g * 2);
            left = cols[0].offsetLeft - PAD;
            width = cols[1].offsetLeft + cols[1].offsetWidth + PAD - left;
            height = bottomOf(cols);
            scale = Math.min(MAX_SCALE, vw / width);
        }

        const tx = -left * scale + (vw - width * scale) / 2;
        map.style.transform = "translate(" + tx + "px, 0) scale(" + scale + ")";
        viewport.style.height = Math.ceil(height * scale) + "px";

        // 선택하지 않은 학년은 흐리게 하고, Tab 키로 이동되지 않게 함
        semCols.forEach(function (col) {
            const visible = view === "all" || col.dataset.grade === view;
            col.classList.toggle("is-dim", !visible);
            col.querySelectorAll(".course").forEach(function (b) { b.tabIndex = visible ? 0 : -1; });
            col.setAttribute("aria-hidden", visible ? "false" : "true");
        });
        heads.forEach(function (h, i) {
            h.classList.toggle("is-dim", view !== "all" && String(i + 1) !== view);
        });
    }

    function setView(next) {
        view = next;
        buttons.forEach(function (b) {
            b.setAttribute("aria-pressed", b.dataset.grade === view ? "true" : "false");
        });
        update();
    }

    buttons.forEach(function (b) {
        b.addEventListener("click", function () { setView(b.dataset.grade); });
    });

    let resizeTimer = null;
    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(update, 120);
    });

    // 메인의 "1학년~4학년" 카드에서 curriculum.html#grade-3 처럼 들어오면 그 학년부터
    const m = location.hash.match(/^#grade-([1-4])$/);
    setView(m ? m[1] : "1");

    /* ---------- 교과목 해설서 팝업 ---------- */
    function row(table, th, td) {
        const tr = el("tr");
        tr.appendChild(el("th", "", th));
        tr.appendChild(el("td", "", td));
        table.appendChild(tr);
    }

    function openCourse(c) {
        dTab.textContent = c.name + ".md";
        dBody.textContent = "";

        const h2 = el("h2", "", c.name);
        h2.id = "course-d-title";
        dBody.appendChild(h2);
        dBody.appendChild(el("p", "section-sub", c.g + "학년 " + c.s + "학기 · " + c.credit + "학점"));

        dBody.appendChild(el("h3", "", "교과목 해설서"));
        dBody.appendChild(el("p", "", c.desc));
        dBody.appendChild(el("p", "example-note mt-16", "해설 내용은 예시입니다."));

        dBody.appendChild(el("h3", "", "기본 정보"));
        const t1 = el("table", "info-table");
        row(t1, "학년 · 학기", c.g + "학년 " + c.s + "학기");
        row(t1, "이수구분", COURSE_TYPE[c.type] || c.type);
        row(t1, "학수번호", c.code);
        row(t1, "학점 · 시간", c.credit + "학점 · 주 " + c.hours + "시간");
        dBody.appendChild(t1);

        dBody.appendChild(el("h3", "", "수업 방식 · 분야"));
        const t2 = el("table", "info-table");
        row(t2, "수업 방식", COURSE_METHOD[c.method] || "일반 강의");
        row(t2, "분야", c.field || "공통");
        dBody.appendChild(t2);

        dialog.showModal();
    }
})();
