/* 학사일정: 다가오는 일정 + 월별 보기 + 진행 중/D-day 표시 */
(function calendarPage() {
    const upBox = document.getElementById("cal-upcoming");
    const title = document.getElementById("cal-title");
    const listBox = document.getElementById("cal-list");
    const monthBox = document.getElementById("cal-months");
    const prevBtn = document.getElementById("cal-prev");
    const nextBtn = document.getElementById("cal-next");

    // 2026년 1월 ~ 2027년 2월 (14개월)
    const months = [];
    for (let i = 0; i < 14; i++) {
        const d = new Date(2026, i, 1);
        months.push({ y: d.getFullYear(), m: d.getMonth() + 1 });
    }

    function todayIndex() {
        const now = today();
        const idx = months.findIndex(function (mo) { return mo.y === now.getFullYear() && mo.m === now.getMonth() + 1; });
        if (idx >= 0) return idx;
        return now < new Date(2026, 0, 1) ? 0 : months.length - 1;
    }

    let index = todayIndex();

    /* 다가오는 일정 3개 */
    const ups = upcomingSchedule(3);
    if (ups.length === 0) upBox.appendChild(el("p", "section-sub", "남은 일정이 없습니다."));
    ups.forEach(function (item) {
        const st = scheduleStatus(item);
        const card = el("div", "card");
        card.appendChild(el("span", "dday" + (st.kind === "now" ? " now" : ""), st.label));
        card.appendChild(el("h3", "", item[2]));
        card.appendChild(el("p", "", fmtPeriod(item[0], item[1])));
        upBox.appendChild(card);
    });

    /* 월 버튼 */
    months.forEach(function (mo, i) {
        const chip = el("button", "chip", mo.y + "." + String(mo.m).padStart(2, "0"));
        chip.type = "button";
        chip.addEventListener("click", function () { index = i; render(); });
        monthBox.appendChild(chip);
    });

    function render() {
        const mo = months[index];
        title.textContent = mo.y + "년 " + mo.m + "월";
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === months.length - 1;
        monthBox.querySelectorAll(".chip").forEach(function (c, i) {
            c.setAttribute("aria-pressed", i === index ? "true" : "false");
        });

        const first = new Date(mo.y, mo.m - 1, 1);
        const last = new Date(mo.y, mo.m, 0);
        // 그 달과 하루라도 겹치는 일정
        const list = SCHEDULE.filter(function (item) {
            return toDate(item[0]) <= last && toDate(item[1]) >= first;
        });

        listBox.textContent = "";
        if (list.length === 0) {
            listBox.appendChild(el("li", "empty", "이 달에는 등록된 일정이 없습니다."));
            return;
        }
        list.forEach(function (item) {
            const st = scheduleStatus(item);
            const li = el("li", "sched-item is-" + st.kind);
            li.appendChild(el("span", "period", fmtPeriod(item[0], item[1])));
            li.appendChild(el("span", "", item[2]));
            li.appendChild(el("span", "status " + st.kind, st.label));
            listBox.appendChild(li);
        });
    }

    prevBtn.addEventListener("click", function () { if (index > 0) { index--; render(); } });
    nextBtn.addEventListener("click", function () { if (index < months.length - 1) { index++; render(); } });
    document.getElementById("cal-today").addEventListener("click", function () { index = todayIndex(); render(); });

    render();
})();
