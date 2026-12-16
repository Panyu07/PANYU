/* 졸업작품전: 연도·분야 필터 + 작품 상세 팝업 */
(function graduationPage() {
    const yearBox = document.getElementById("work-year");
    const fieldBox = document.getElementById("work-field");
    const listBox = document.getElementById("work-list");
    const count = document.getElementById("work-count");
    const dialog = document.getElementById("work-dialog");
    const dTab = document.getElementById("work-d-tab");
    const dBody = document.getElementById("work-d-body");
    const state = { year: "전체", field: "전체" };

    setupDialog(dialog);

    const years = ["전체"].concat(Array.from(new Set(WORKS.map(function (w) { return String(w.year); }))));
    const fields = ["전체"].concat(Array.from(new Set(WORKS.map(function (w) { return w.field; }))));

    function makeChips(box, values, key) {
        values.forEach(function (v) {
            const chip = el("button", "chip", v);
            chip.type = "button";
            chip.dataset.value = v;
            chip.addEventListener("click", function () { state[key] = v; render(); });
            box.appendChild(chip);
        });
    }
    makeChips(yearBox, years, "year");
    makeChips(fieldBox, fields, "field");

    function openWork(w) {
        dTab.textContent = w.team.replace("팀 ", "") + "/README.md";
        dBody.textContent = "";
        dBody.appendChild(el("span", "work-meta", w.year + " · " + w.field + " · " + w.team + " (" + w.members + "명)"));
        const h2 = el("h2", "", w.title);
        h2.id = "work-d-title";
        dBody.appendChild(h2);
        dBody.appendChild(el("p", "section-sub", w.summary));
        dBody.appendChild(el("h3", "", "작품 소개"));
        dBody.appendChild(el("p", "", w.desc));
        dBody.appendChild(el("h3", "", "사용 기술"));
        const stack = el("div", "stack");
        w.stack.forEach(function (s) { stack.appendChild(el("span", "tag", s)); });
        dBody.appendChild(stack);
        dBody.appendChild(el("p", "example-note mt-24", "작품 정보는 실습용 예시입니다."));
        dialog.showModal();
    }

    function render() {
        yearBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.value === state.year ? "true" : "false"); });
        fieldBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.value === state.field ? "true" : "false"); });

        const list = WORKS.filter(function (w) {
            return (state.year === "전체" || String(w.year) === state.year) && (state.field === "전체" || w.field === state.field);
        });
        count.textContent = "작품 " + list.length + "개";
        listBox.textContent = "";
        if (list.length === 0) listBox.appendChild(el("p", "empty", "조건에 맞는 작품이 없습니다."));

        list.forEach(function (w) {
            const card = el("article", "card work-card");
            const btn = el("button", "work-open");
            btn.type = "button";
            btn.setAttribute("aria-label", w.title + " 자세히 보기");
            btn.appendChild(el("div", "work-thumb", w.title));
            const info = el("div", "work-info");
            info.appendChild(el("span", "work-meta", w.year + " · " + w.field + " · " + w.team));
            info.appendChild(el("h3", "", w.title));
            info.appendChild(el("p", "", w.summary));
            btn.appendChild(info);
            btn.addEventListener("click", function () { openWork(w); });
            card.appendChild(btn);
            listBox.appendChild(card);
        });
    }

    render();
})();
