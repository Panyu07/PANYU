/* 연구실 소개: 카드 생성 + 분야 필터 + 자세히 보기 팝업 */
(function labPage() {
    const filterBox = document.getElementById("lab-filter");
    const listBox = document.getElementById("lab-list");
    const dialog = document.getElementById("lab-dialog");
    const dTab = document.getElementById("lab-d-tab");
    const dBody = document.getElementById("lab-d-body");
    let selected = "전체";

    setupDialog(dialog);

    ["전체"].concat(FIELDS).forEach(function (field) {
        const chip = el("button", "chip", field);
        chip.type = "button";
        chip.dataset.field = field;
        chip.addEventListener("click", function () { selected = field; render(); });
        filterBox.appendChild(chip);
    });

    function ownerBlock(prof) {
        const box = el("div", "lab-owner");
        box.appendChild(makeAvatar(prof));
        const text = el("div");
        text.appendChild(el("strong", "", prof.name + " 교수 연구실"));
        text.appendChild(el("span", "", prof.major || prof.field));
        box.appendChild(text);
        return box;
    }

    function openLab(lab) {
        const prof = findFaculty(lab.prof);
        dTab.textContent = lab.name.replace(/[^A-Za-z]+/g, "-").toLowerCase().replace(/-+$/, "") + ".md";
        dBody.textContent = "";
        dBody.appendChild(ownerBlock(prof));
        const h2 = el("h2", "", lab.name);
        h2.id = "lab-d-title";
        dBody.appendChild(h2);
        dBody.appendChild(el("p", "section-sub", lab.ko + " · " + prof.room));

        dBody.appendChild(el("h3", "", "소개"));
        dBody.appendChild(el("p", "", lab.intro));

        dBody.appendChild(el("h3", "", "연구 주제"));
        const ul = el("ul");
        lab.topics.forEach(function (t) { ul.appendChild(el("li", "", t)); });
        dBody.appendChild(ul);

        dBody.appendChild(el("h3", "", "키워드"));
        const tags = el("div", "stack");
        lab.tags.forEach(function (t) { tags.appendChild(el("span", "tag", "#" + t)); });
        dBody.appendChild(tags);

        dBody.appendChild(el("h3", "", "학부연구생"));
        dBody.appendChild(el("p", "", "상시 모집 · 관심 있는 학생은 " + prof.name + " 교수님께 문의하세요."));
        dBody.appendChild(el("p", "example-note mt-16", "연구실 정보는 실습용 예시입니다."));
        dialog.showModal();
    }

    function render() {
        filterBox.querySelectorAll(".chip").forEach(function (c) {
            c.setAttribute("aria-pressed", c.dataset.field === selected ? "true" : "false");
        });
        listBox.textContent = "";
        LABS.forEach(function (lab) {
            const prof = findFaculty(lab.prof);
            if (selected !== "전체" && prof.field !== selected) return;

            const card = el("article", "card lab-card");
            card.appendChild(ownerBlock(prof));
            const h3 = el("h3", "", lab.name);
            h3.appendChild(el("small", "", lab.ko));
            card.appendChild(h3);
            card.appendChild(el("p", "", lab.oneLine));
            const tags = el("div", "tags");
            lab.tags.forEach(function (t) { tags.appendChild(el("span", "tag", "#" + t)); });
            card.appendChild(tags);
            card.appendChild(el("p", "loc", "📍 " + prof.room));
            const btn = el("button", "btn btn-ghost", "자세히 보기");
            btn.type = "button";
            btn.addEventListener("click", function () { openLab(lab); });
            card.appendChild(btn);
            listBox.appendChild(card);
        });
    }

    render();
})();
