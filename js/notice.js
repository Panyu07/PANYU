/* 커뮤니티: 공지사항 / 취업·공모전 탭 + 제목 검색 + 주소(#notice, #jobs)로 탭 선택 */
(function noticePage() {
    const tabs = Array.from(document.querySelectorAll(".tab"));
    const panel = document.getElementById("board-panel");
    const caption = document.getElementById("board-caption");
    const body = document.getElementById("board-body");
    const empty = document.getElementById("board-empty");
    const search = document.getElementById("board-q");
    const names = { notice: "공지사항", jobs: "취업/공모전" };
    let cat = "notice";

    function setCat(next) {
        cat = names[next] ? next : "notice";
        tabs.forEach(function (t) {
            const on = t.dataset.cat === cat;
            t.setAttribute("aria-selected", on ? "true" : "false");
            t.tabIndex = on ? 0 : -1;
            if (on) panel.setAttribute("aria-labelledby", t.id);
        });
        caption.textContent = names[cat] + " 목록";
        render();
    }

    function render() {
        const q = search.value.trim().toLowerCase();
        const list = NOTICES
            .filter(function (n) { return n.cat === cat; })
            .filter(function (n) { return n.title.toLowerCase().indexOf(q) !== -1; })
            .sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.date.localeCompare(a.date); });

        body.textContent = "";
        empty.hidden = list.length !== 0;
        list.forEach(function (n, i) {
            const tr = el("tr");
            tr.appendChild(el("td", "no", n.pin ? "" : String(list.length - i)));
            if (n.pin) tr.firstChild.appendChild(el("span", "pin", "공지"));
            tr.appendChild(el("td", "", n.title));
            tr.appendChild(el("td", "date", fmtDate(n.date)));
            body.appendChild(tr);
        });
    }

    tabs.forEach(function (t, i) {
        t.addEventListener("click", function () {
            history.replaceState(null, "", "#" + t.dataset.cat);
            setCat(t.dataset.cat);
        });
        // 왼쪽/오른쪽 화살표로 탭 이동
        t.addEventListener("keydown", function (e) {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
            next.focus();
            next.click();
        });
    });

    search.addEventListener("input", render);
    document.getElementById("board-search").addEventListener("submit", function (e) { e.preventDefault(); });

    // 메뉴의 "커뮤니티 > 취업/공모전"처럼 주소 끝(#jobs)으로 들어오면 그 탭을 엽니다.
    window.addEventListener("hashchange", function () { setCat(location.hash.slice(1)); });
    setCat(location.hash.slice(1));
})();
