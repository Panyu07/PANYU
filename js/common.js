/* =========================================================
   모든 페이지 공통: 흐르는 코드 배경, 로그인 팝업, 공통 함수
   ========================================================= */

/* ---------- 공통 함수 ---------- */

// 요소 만들기: el("p", "class", "글자")
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
}

function findFaculty(id) {
    return FACULTY.find(function (p) { return p.id === id; });
}

// 교수 사진 또는 이니셜 아이콘
function makeAvatar(prof) {
    const box = el("div", "avatar");
    if (prof.photo) {
        const img = document.createElement("img");
        img.src = prof.photo;
        img.alt = prof.name + " 교수 사진";
        img.loading = "lazy";
        box.appendChild(img);
    } else {
        box.classList.add("initial");
        box.textContent = prof.name.charAt(0);
        box.setAttribute("role", "img");
        box.setAttribute("aria-label", prof.name + " 교수 (사진 없음)");
    }
    return box;
}

/* 날짜: "2026-12-17" 문자열을 그날 0시 Date로 */
function toDate(str) {
    const p = str.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}
function today() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}
function dayDiff(a, b) {
    return Math.round((a - b) / 86400000);
}
function fmtDate(str) {
    return str.replace(/-/g, ".");
}
function fmtPeriod(start, end) {
    if (start === end) return fmtDate(start);
    return fmtDate(start) + " ~ " + fmtDate(end).slice(start.slice(0, 4) === end.slice(0, 4) ? 5 : 0);
}

/* 학사일정 상태: 진행 중 / D-n / 종료 */
function scheduleStatus(item) {
    const now = today();
    const s = toDate(item[0]);
    const e = toDate(item[1]);
    if (now >= s && now <= e) return { kind: "now", label: "진행 중" };
    if (now < s) return { kind: "soon", label: "D-" + dayDiff(s, now) };
    return { kind: "past", label: "종료" };
}

/* 다가오는(또는 진행 중인) 일정 n개 */
function upcomingSchedule(n) {
    const now = today();
    return SCHEDULE.filter(function (item) { return toDate(item[1]) >= now; }).slice(0, n);
}

/* 팝업 열기/닫기 공통: 바깥(배경) 클릭으로 닫기 */
function setupDialog(dialog) {
    dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close();
    });
    dialog.querySelectorAll("[data-close]").forEach(function (btn) {
        btn.addEventListener("click", function () { dialog.close(); });
    });
}

/* ---------- 흐르는 코드 배경 ---------- */
(function codeBackground() {
    const bg = document.querySelector(".code-bg");
    if (!bg) return;

    const snippets = [
        '<span class="k">def</span> <span class="f">hello</span>(name):\n    <span class="k">return</span> <span class="s">f"hello, {name}"</span>',
        '<span class="k">const</span> dept = <span class="s">"소프트웨어학과"</span>;\nconsole.<span class="f">log</span>(dept);',
        '<span class="k">for</span> (<span class="k">int</span> i = 0; i &lt; n; i++) {\n    sum += arr[i];\n}',
        '<span class="c">&lt;!-- 웹프로그래밍 --&gt;</span>\n&lt;<span class="k">main</span> id=<span class="s">"app"</span>&gt;&lt;/<span class="k">main</span>&gt;',
        '.card {\n    display: <span class="s">grid</span>;\n    gap: <span class="s">18px</span>;\n}',
        '<span class="k">SELECT</span> name, credit\n<span class="k">FROM</span> course\n<span class="k">WHERE</span> grade = 1;',
        '<span class="k">class</span> <span class="f">Node</span>:\n    <span class="k">def</span> <span class="f">__init__</span>(self, v):\n        self.next = <span class="k">None</span>',
        '$ git commit -m <span class="s">"졸업작품 완성"</span>\n$ git push origin main',
        'model.<span class="f">fit</span>(X_train, y_train)\nacc = model.<span class="f">score</span>(X_test, y_test)',
        '<span class="k">while</span> (queue.length) {\n    <span class="k">const</span> v = queue.<span class="f">shift</span>();\n}',
        '<span class="c"># 알고리즘: 이진 탐색</span>\nmid = (lo + hi) // 2',
        '<span class="k">#include</span> <span class="s">&lt;stdio.h&gt;</span>\n<span class="k">int</span> <span class="f">main</span>(<span class="k">void</span>) { <span class="k">return</span> 0; }',
        'fetch(<span class="s">"/api/notice"</span>)\n    .<span class="f">then</span>(res =&gt; res.<span class="f">json</span>());',
        '<span class="k">if</span> err != <span class="k">nil</span> {\n    <span class="k">return</span> err\n}'
    ];

    function shuffle(list) {
        const copy = list.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = copy[i]; copy[i] = copy[j]; copy[j] = t;
        }
        return copy;
    }

    const columnWidth = 340;
    const count = Math.max(2, Math.ceil(window.innerWidth / columnWidth));
    for (let c = 0; c < count; c++) {
        const pre = el("pre", "stream");
        pre.setAttribute("aria-hidden", "true");
        const block = shuffle(snippets).join("\n\n\n");
        // 같은 내용을 두 번 이어 붙여서 -50% 이동 후 처음으로 돌아가도 끊김 없이 이어지게 함
        pre.innerHTML = block + "\n\n\n" + block + "\n\n\n";
        pre.style.left = (c * columnWidth + 20) + "px";
        pre.style.animationDuration = (70 + c * 11) + "s";
        pre.style.animationDelay = (-c * 9) + "s";
        bg.appendChild(pre);
    }
})();

/* ---------- 로그인 (형식상만: 입력값을 보내거나 저장하지 않음) ---------- */
(function loginDialog() {
    const openBtn = document.getElementById("login-open");
    const dialog = document.getElementById("login-dialog");
    if (!openBtn || !dialog) return;

    const form = dialog.querySelector("form");
    const msg = dialog.querySelector(".login-msg");

    setupDialog(dialog);

    openBtn.addEventListener("click", function () {
        msg.textContent = "";
        form.reset();
        dialog.showModal();
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        // 입력한 아이디·비밀번호는 읽지도 저장하지도 않고 바로 지웁니다.
        form.reset();
        msg.textContent = "실습용 페이지라 실제 로그인은 되지 않습니다.";
    });

    dialog.addEventListener("close", function () {
        form.reset();
    });
})();
