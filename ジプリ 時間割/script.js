"use strict";
// 1行目に記載している "use strict" は削除しないでください
// ==========================
// 教科リスト
// ==========================
const firstSubject = [
    "国語","数学","電気","工管","製図","機械工作",
    "社会倫理","英語","セミナー","スクーリング",
    "安全","工業技術基礎","クラブ"
];
const secondSubject = [
    "国語","数学","電気","工管","英語","スクーリング",
    "製図","工作","書道・美術","ALT","セミナー",
    "社会倫理","自動車工学","自動車力学","クラブ"
];
const thirdSubject = [
    "国語","自動車工学","自動車力学","ALT","製図",
    "機械工作","社会倫理","スクーリング","情報",
    "セミナー","クラブ"
];
// 学年に応じて教科配列を返す
function getSubjectsByGrade(grade) {
    switch (grade) {
        case "first":  return firstSubject;
        case "second": return secondSubject;
        case "third":  return thirdSubject;
        default:       return [];
    }
}
// 教科選択用の <select> を作る
function createSubjectSelect(subjects) {
    const timeSelect = document.createElement("select");
    for (const subject of subjects) {
        const option = document.createElement("option");
        option.innerText = subject;
        option.value     = subject;
        timeSelect.appendChild(option);
    }
    return timeSelect;
}
// ==========================
// 管理者モード判定（簡易）
// ==========================
// ※ JS のソースを見ればパスワードが分かるので、
//   あくまで「簡易な編集モード切り替え」です。
const ADMIN_PASSWORD = "1234";  // 好きな数字に変えてください
let isAdmin = false;
const input = prompt("管理者の方はパスワードを入力してください（閲覧のみの方は空のままOK）");
if (input === ADMIN_PASSWORD) {
    isAdmin = true;
    alert("管理者モード：時間割とお知らせを編集できます。");
} else {
    isAdmin = false;
    alert("閲覧モード：時間割・お知らせは編集できません。");
}
// ==========================
// 保存済み時間割の読み込み
// ==========================
const savedTimetables = JSON.parse(localStorage.getItem("timetables") || "{}");
// ==========================
// HTML要素の取得（共通）
// ==========================
const gradeSelect = document.getElementById("grade");
const classSelect = document.getElementById("class");
const timeCells   = document.querySelectorAll(".time");
// ==========================
// 時間割を表示（モード別）
// ==========================
function updateTimetable() {
    const grade  = gradeSelect.value;   // "first" / "second" / "third"
    const _class = classSelect.value;   // "classA" など
    const subjects = getSubjectsByGrade(grade);
    // 「学年＋クラスごとのキー」（例: "second-classB"）
    const key = `${grade}-${_class}`;
    const timetable = savedTimetables[key] || {};  // そのクラスの保存済み時間割
    for (const cell of timeCells) {
        cell.innerHTML = "";   // 中身をいったん空にする
        // ---------- 閲覧モード（isAdmin=false） ----------
        if (!isAdmin) {
            const span = document.createElement("span");
            // 保存されていればその教科、なければ空欄
            span.innerText = timetable[cell.id] || "";
            cell.appendChild(span);
            // 閲覧モードなので、ここで次のセルへ
            continue;
        }
        // ---------- 管理者モード（isAdmin=true） ----------
        const select = createSubjectSelect(subjects);
        select.dataset.periodId = cell.id;    // 例: "月1"
        // もし保存済みの教科があれば選択状態にする
        if (timetable[cell.id]) {
            select.value = timetable[cell.id];
        }
        // 教科が変更されたら保存する
        select.addEventListener("change", () => {
            const currentGrade  = gradeSelect.value;
            const currentClass  = classSelect.value;
            const currentKey    = `${currentGrade}-${currentClass}`;
            if (!savedTimetables[currentKey]) {
                savedTimetables[currentKey] = {};
            }
            // このセル（例: "月1"）に選ばれた教科を保存
            savedTimetables[currentKey][cell.id] = select.value;
            // ブラウザに永続保存
            localStorage.setItem("timetables", JSON.stringify(savedTimetables));
        });
        cell.appendChild(select);
    }
}
// ==========================
// お知らせ欄（学年ごと＋管理者編集）
// ==========================
// 学年ごとの初期お知らせ（最初のデフォルト）
const defaultAnnouncements = {
    first: [
        "new★ 1年生：9月25日の国語は保護メガネが必要です。",
        "new★ 1年生：体育は体育館で行います。"
    ],
    second: [
        "new★ 2年生：9月35日の数学は数字ブロックと計算カードが必要です。",
        "new★ 2年生：緊急9月89日は休校になります。"
    ],
    third: [
        "new★ 3年生：自動車工学レポートの締切は9月30日です。",
        "new★ 3年生：スクーリングの日程が変更されました。"
    ]
};
// HTML要素（お知らせ関連）
const scBox               = document.querySelector(".scBox");
const adminArea           = document.getElementById("adminAnnouncementArea");
const announcementInput   = document.getElementById("announcementInput");
const announcementSaveBtn = document.getElementById("announcementSave");
// 保存済みのお知らせを読み込む（なければデフォルトを使う）
let announcements = JSON.parse(localStorage.getItem("announcements") || "null");
if (!announcements) {
    announcements = defaultAnnouncements;
}
// お知らせ欄を学年に応じて表示
function renderAnnouncements() {
    const gradeValue = gradeSelect.value;   // "first" / "second" / "third"
    const list       = announcements[gradeValue] || [];
    // 表示用 <p> を作り直す
    scBox.innerHTML = "";
    for (const text of list) {
        const p = document.createElement("p");
        p.textContent = text;
        scBox.appendChild(p);
    }
    // 管理者モードなら textarea にも反映
    if (isAdmin) {
        announcementInput.value = list.join("\n"); // 1行1件のお知らせ
    }
}
// 管理者用：お知らせ編集エリアの表示／非表示
if (isAdmin) {
    adminArea.style.display = "block";
    // 保存ボタン
    announcementSaveBtn.addEventListener("click", () => {
        const gradeValue = gradeSelect.value;
        // textarea の内容を行ごとに分割して配列にする
        const lines = announcementInput.value
            .split("\n")
            .map(s => s.trim())
            .filter(s => s.length > 0); // 空行は除く
        announcements[gradeValue] = lines;
        // localStorage に保存（ブラウザを閉じても残る）
        localStorage.setItem("announcements", JSON.stringify(announcements));
        // 画面表示も更新
        renderAnnouncements();
        alert("この学年のお知らせを保存しました。");
    });
} else {
    // 閲覧者モードでは編集エリアを隠す
    adminArea.style.display = "none";
}
// ==========================
// イベント登録 ＆ 初期表示
// ==========================
// 学年が変わった時：時間割＋お知らせ両方更新
gradeSelect.addEventListener("change", () => {
    updateTimetable();
    renderAnnouncements();
});
// クラス変更時：時間割のみ更新
classSelect.addEventListener("change", updateTimetable);
// ページ読み込み時に表示
updateTimetable();
renderAnnouncements();