/* 입학 안내 / FAQ: 질문 펼치기 + 검색 */
(function admissionPage() {
    const listBox = document.getElementById("faq-list");
    const empty = document.getElementById("faq-empty");
    const search = document.getElementById("faq-q");

    const items = FAQS.map(function (f) {
        const d = el("details", "faq-item");
        d.appendChild(el("summary", "", f.q));
        d.appendChild(el("p", "answer", f.a));
        listBox.appendChild(d);
        return { node: d, text: (f.q + " " + f.a).toLowerCase() };
    });

    search.addEventListener("input", function () {
        const q = search.value.trim().toLowerCase();
        let shown = 0;
        items.forEach(function (item) {
            const match = item.text.indexOf(q) !== -1;
            item.node.hidden = !match;
            if (match) shown++;
            // 검색어가 있으면 찾은 질문의 답을 펼쳐서 보여 줌
            item.node.open = match && q !== "";
        });
        empty.hidden = shown !== 0;
    });

    document.getElementById("faq-search").addEventListener("submit", function (e) { e.preventDefault(); });
})();
