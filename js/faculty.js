/* 교수 소개: 카드 생성 + 연구 분야 필터 */
(function facultyPage() {
    const filterBox = document.getElementById("fac-filter");
    const listBox = document.getElementById("fac-list");
    const countText = document.getElementById("fac-count");
    let selected = "전체";

    ["전체"].concat(FIELDS).forEach(function (field) {
        const chip = el("button", "chip", field);
        chip.type = "button";
        chip.dataset.field = field;
        chip.addEventListener("click", function () { selected = field; render(); });
        filterBox.appendChild(chip);
    });

    function addRow(dl, term, value) {
        dl.appendChild(el("dt", "", term));
        dl.appendChild(el("dd", "", value));
    }

    function render() {
        filterBox.querySelectorAll(".chip").forEach(function (c) {
            c.setAttribute("aria-pressed", c.dataset.field === selected ? "true" : "false");
        });
        listBox.textContent = "";
        const list = FACULTY.filter(function (p) { return selected === "전체" || p.field === selected; });
        countText.textContent = selected + " · " + list.length + "명";

        list.forEach(function (p) {
            const card = el("article", "card prof-card");
            card.appendChild(makeAvatar(p));
            const info = el("div");
            const h3 = el("h3", "", p.name);
            h3.appendChild(el("small", "", "교수 · " + p.degree));
            info.appendChild(h3);
            info.appendChild(el("span", "tag", p.field));
            const dl = el("dl");
            addRow(dl, "전공", p.major || "-");
            addRow(dl, "연구실", p.room);
            addRow(dl, "전화", p.phone + " (예시)");
            addRow(dl, "이메일", p.email + " (예시)");
            info.appendChild(dl);
            card.appendChild(info);
            listBox.appendChild(card);
        });
    }

    render();
})();
