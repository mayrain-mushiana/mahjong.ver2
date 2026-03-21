/* ===============================
   LocalStorage 保存
================================*/

function saveRecords() {
  localStorage.setItem("mahjongRecords", JSON.stringify(records));
}

/* ===============================
   LocalStorage 読み込み
================================*/

function loadRecords() {
  const data = localStorage.getItem("mahjongRecords");

  if (data) {
    records = JSON.parse(data);
  }
}

/* ===============================
   店名データ
================================*/

let shops = [];

function saveShops() {
  localStorage.setItem("mahjongShops", JSON.stringify(shops));
}

function loadShops() {
  const data = localStorage.getItem("mahjongShops");

  if (data) {
    shops = JSON.parse(data);
  }
}

let records = {};
let totalFirst = 0,
  totalSecond = 0,
  totalThird = 0;
let currentDate = new Date();

let deleteIndex = 0; //li削除用の変数

document.getElementById("recordDate").value = new Date()
  .toISOString()
  .slice(0, 10);

document.getElementById("update-recordDate").value = new Date()
  .toISOString()
  .slice(0, 10);

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0",
  )}`;
}

function updateMonthDisplay() {
  const key = getMonthKey(currentDate);
  document.getElementById("currentMonth").textContent =
    `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月`;
  updateChart();
  renderRecords();
}

function changeMonth(delta) {
  currentDate.setMonth(currentDate.getMonth() + delta);
  updateMonthDisplay();
}

function addRecord() {
  const date = document.getElementById("recordDate").value;
  const first = parseInt(document.getElementById("first").value) || 0;
  const second = parseInt(document.getElementById("second").value) || 0;
  const third = parseInt(document.getElementById("third").value) || 0;
  const pointType = document.getElementById("pointType").value; // 'win' or 'lose'
  const points = parseInt(document.getElementById("points").value) || 0;
  const shopName = document.getElementById("shopName").value;
  const gameFee = parseInt(document.getElementById("gameFee").value) || 0;
  const topPrize = parseInt(document.getElementById("topPrize").value) || 0;
  const memo = document.getElementById("memo").value;

  if (first < 0 || second < 0 || third < 0) {
    alert("マイナスの着順は入力できません！");
    return;
  }

  if (first === 0 && second === 0 && third === 0) {
    alert("着順を入力してください！");
    return;
  }

  const monthKey = date.slice(0, 7);
  if (!records[monthKey]) records[monthKey] = [];

  records[monthKey].push({
    date,
    first,
    second,
    third,
    pointType, // ← 勝敗を追加
    points,
    shopName,
    gameFee,
    topPrize,
    memo, // ← メモを追加（表示はしない）
  });

  saveRecords(); // ← 追加

  Object.keys(records).forEach((month) => {
    records[month].sort((a, b) => new Date(a.date) - new Date(b.date));
  });

  if (monthKey === getMonthKey(currentDate)) {
    totalFirst += first;
    totalSecond += second;
    totalThird += third;
  }
  updateChart();
  renderRecords();

  document.getElementById("formContainer").style.display = "none";
  document.getElementById("addButton").style.display = "flex";
}

function renderRecords() {
  const key = getMonthKey(currentDate);
  const recordLists = document.getElementById("recordLists");
  recordLists.innerHTML = "";

  let ul = document.createElement("ul");
  ul.classList.add("record-list");

  // 月ごとのデータを処理
  const monthRecords = records[key] || [];

  // それぞれのデータにインデックスを付けて表示
  monthRecords.forEach((record, index) => {
    let li = document.createElement("li");
    li.setAttribute("data-index", index); // 新たにインデックスを設定

    let leftP = document.createElement("p");
    leftP.style.textAlign = "left";
    leftP.style.lineHeight = "1.5";
    leftP.innerHTML = `${record.date.slice(5).replace("-", "/")}　${
      record.shopName
    }<br>1着: ${record.first}回, 2着: ${record.second}回, 3着: ${
      record.third
    }回`;

    let rightP = document.createElement("p");
    let pointsSpan = document.createElement("span");
    pointsSpan.textContent = `${
      record.points * (record.pointType === "win" ? 1 : -1)
    }pt`;

    // 勝敗に応じて色を変更
    if (record.pointType === "win") {
      pointsSpan.style.color = "green";
      pointsSpan.style.fontWeight = "bold";
    } else if (record.pointType === "lose") {
      pointsSpan.style.color = "red";
      pointsSpan.style.fontWeight = "bold";
    }

    rightP.appendChild(pointsSpan);
    rightP.classList.add("points-right");

    li.appendChild(leftP);
    li.appendChild(rightP);
    // 編集ボタン（鉛筆）
    let editButton = document.createElement("button");
    editButton.textContent = "✏️";
    editButton.classList.add("edit-button");

    editButton.addEventListener("click", () => {
      showUpdateForm();
    });

    li.appendChild(editButton);

    ul.appendChild(li);

    let timer; // タイマーを保持する変数

    //li.addEventListener("touchstart", (e) => {
    //  e.preventDefault(); // タッチイベントのデフォルト動作を防ぐ
    //  const startTime = new Date().getTime(); // タッチ開始時刻
    //  const longPressThreshold = 500; // 500msの長押し時間
    //
    //  timer = setTimeout(() => {
    //    const currentTime = new Date().getTime();
    //    const touchDuration = currentTime - startTime;
    //
    //    if (touchDuration >= longPressThreshold) {
    //      showUpdateForm();
    //    }
    //  }, longPressThreshold);
    //
    //  li.addEventListener("touchend", () => {
    //    clearTimeout(timer);
    //  });
    //});

    // PC用：ダブルクリックで編集フォーム表示＋確認ダイアログ
    //li.addEventListener("dblclick", () => {
    //  const confirmed = window.confirm("この記録を編集しますか？");
    //  if (confirmed) {
    //    showUpdateForm();
    //  }
    //});

    // 共通：編集フォーム表示処理
    function showUpdateForm() {
      document.getElementById("update-formContainer").style.display = "block";
      document.getElementById("addButton").style.display = "none";

      const rc = records[key][index];

      const fields = [
        "update-first",
        "update-second",
        "update-third",
        "update-pointType",
        "update-points",
        "update-shopName",
        "update-gameFee",
        "update-topPrize",
        "update-memo",
      ];

      fields.forEach((field) => {
        document.getElementById(field).value = rc[field.slice(7)];
      });

      document.getElementById("update-recordDate").value =
        records[getMonthKey(currentDate)][index].date;

      deleteIndex = index;
    }
  });

  recordLists.appendChild(ul);
  recordLists.style.transform = `translateX(0%)`;
}

function renderShops() {
  // 店名を表示するselect要素
  const selectIds = ["shopName", "update-shopName", "deleteShopInput"];

  selectIds.forEach((id) => {
    const select = document.getElementById(id);

    // 一旦中身を空にする
    select.innerHTML = "";

    // shops配列からoptionを作る
    shops.forEach((shop) => {
      const option = document.createElement("option");

      option.value = shop;
      option.textContent = shop;

      select.appendChild(option);
    });
  });
}

function updateChart() {
  const key = getMonthKey(currentDate); // 現在の月のキーを取得
  const monthRecords = records[key] || []; // 表示中の月のデータだけ取得

  let totalFirst = 0,
    totalSecond = 0,
    totalThird = 0,
    totalGameFee = 0,
    totalTopPrize = 0,
    totalPoints = 0;

  // 月ごとのデータを集計
  monthRecords.forEach((record) => {
    totalFirst += record.first;
    totalSecond += record.second;
    totalThird += record.third;
    totalGameFee +=
      record.gameFee * (record.first + record.second + record.third);
    totalTopPrize += record.topPrize * record.first;
    totalPoints += record.points * (record.pointType === "win" ? 1 : -1);
  });

  const total = totalFirst + totalSecond + totalThird;
  const canvas = document.getElementById("pieChart");
  const ctx = canvas.getContext("2d");
  const centerX = canvas.width / 2;
  const centerY = canvas.width / 2 - 70;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (total === 0) {
    ctx.fillStyle = "#ccc";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("データなし", centerX, centerY);
    return;
  }

  let angles = [totalFirst / total, totalSecond / total, totalThird / total];
  let colors = ["darkgreen", "orange", "brown"];
  let labels = ["1着", "2着", "3着"];
  let startAngle = -Math.PI / 2;
  let totalRk = [totalFirst, totalSecond, totalThird];

  for (let i = 0; i < 3; i++) {
    let sliceAngle = angles[i] * 2 * Math.PI;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, 100, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fill();

    let midAngle = startAngle + sliceAngle / 2;
    let textX = centerX + Math.cos(midAngle) * 130;
    let textY = centerY + Math.sin(midAngle) * 130;
    let percentage = (angles[i] * 100).toFixed(2) + "%";

    ctx.fillStyle = colors[i];
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(labels[i], textX, textY - 10);
    ctx.fillText(percentage, textX, textY + 10);

    ctx.fillStyle = "white";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
      totalRk[i],
      textX - Math.cos(midAngle) * 57,
      textY - Math.sin(midAngle) * 57 + 5,
    );

    startAngle += sliceAngle;
  }

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(centerX, centerY, 50, 0, Math.PI * 2);
  ctx.fill();

  let avgRank = (
    (1 * totalFirst + 2 * totalSecond + 3 * totalThird) /
    total
  ).toFixed(2);
  ctx.fillStyle = "#000";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText("平均着順", centerX, centerY - 5);
  ctx.fillText(avgRank, centerX, centerY + 15);

  ctx.fillText("+", centerX - 88, centerY + 210);
  ctx.fillText("+", centerX, centerY + 210);
  ctx.fillText("=", centerX + 88, centerY + 210);

　if (totalPoints + totalGameFee + totalTopPrize > 0) {
    ctx.fillStyle = "green";
  } else {
    ctx.fillStyle = "red";
  }
     
  ctx.fillText("総合pt", centerX + 130, centerY + 180);
  ctx.fillText(
    totalPoints + totalGameFee + totalTopPrize + "pt",
    centerX + 130,
    centerY + 210,
  );
  ctx.fillStyle = "blue";
  ctx.fillText("ゲーム代", centerX - 45, centerY + 180);
  ctx.fillText(totalGameFee + "pt", centerX - 45, centerY + 210);
  ctx.fillStyle = "purple";
  ctx.fillText("トップ賞", centerX + 45, centerY + 180);
  ctx.fillText(totalTopPrize + "pt", centerX + 45, centerY + 210);

  

　if (totalPoints > 0) {
    ctx.fillStyle = "green";
  } else {
    ctx.fillStyle = "red";
  }
   
  ctx.fillText("収支", centerX - 130, centerY + 180);
  ctx.fillText(totalPoints + "pt", centerX - 130, centerY + 210);

  document.getElementById("addButton").style.display = "flex";
}

document.getElementById("addButton").addEventListener("click", () => {
  document.getElementById("formContainer").style.display = "block";
  document.getElementById("addButton").style.display = "none";
});

document.getElementById("closeForm").addEventListener("click", () => {
  document.getElementById("formContainer").style.display = "none";
  document.getElementById("addButton").style.display = "flex";
});

document.getElementById("update-closeForm").addEventListener("click", () => {
  document.getElementById("update-formContainer").style.display = "none";
  document.getElementById("addButton").style.display = "flex";
});

document.getElementById("closeShopForm").addEventListener("click", () => {
  document.getElementById("addShopForm").style.display = "none";
  document.getElementById("overlay").style.display = "none";
});

document.getElementById("closeDeleteShopForm").addEventListener("click", () => {
  document.getElementById("deleteShopForm").style.display = "none";
  document.getElementById("overlay").style.display = "none";
});

document.addEventListener("DOMContentLoaded", () => {
  loadRecords();
  loadShops();

  renderShops();

  updateMonthDisplay();
});
document.getElementById("update-updateButton").addEventListener("click", () => {
  records[getMonthKey(currentDate)].splice(deleteIndex, 1); // records配列から削除

  const date = document.getElementById("update-recordDate").value;
  const first = parseInt(document.getElementById("update-first").value) || 0;
  const second = parseInt(document.getElementById("update-second").value) || 0;
  const third = parseInt(document.getElementById("update-third").value) || 0;
  const pointType = document.getElementById("update-pointType").value; // 'win' or 'lose'
  const points = parseInt(document.getElementById("update-points").value) || 0;
  const shopName = document.getElementById("update-shopName").value;
  const gameFee =
    parseInt(document.getElementById("update-gameFee").value) || 0;
  const topPrize =
    parseInt(document.getElementById("update-topPrize").value) || 0;
  const memo = document.getElementById("update-memo").value;

  if (first < 0 || second < 0 || third < 0) {
    alert("マイナスの着順は入力できません！");
    return;
  }

  if (first === 0 && second === 0 && third === 0) {
    alert("着順を入力してください！");
    return;
  }

  const monthKey = date.slice(0, 7);
  if (!records[monthKey]) records[monthKey] = [];

  const userConfirmed = window.confirm(`データを更新しますか？`);

  if (userConfirmed) {
    records[monthKey].push({
      date,
      first,
      second,
      third,
      pointType, // ← 勝敗を追加
      points,
      shopName,
      gameFee,
      topPrize,
      memo, // ← メモを追加（表示はしない）
    });

    Object.keys(records).forEach((month) => {
      records[month].sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    /* LocalStorage 保存（←ここが追加） */

    saveRecords();

    if (monthKey === getMonthKey(currentDate)) {
      totalFirst += first;
      totalSecond += second;
      totalThird += third;
    }

    updateChart();
    renderRecords();

    document.getElementById("update-formContainer").style.display = "none";
    document.getElementById("addButton").style.display = "flex";
  }
});

document.getElementById("update-deleteButton").addEventListener("click", () => {
  const userConfirmed = window.confirm(`データを削除しますか？`);

  if (userConfirmed) {
    records[getMonthKey(currentDate)].splice(deleteIndex, 1); // records配列から削除

    /* LocalStorage 保存（←ここが追加） */

    saveRecords();

    updateChart(); // 円グラフを再描画
    renderRecords(); // リストを再描画

    document.getElementById("update-formContainer").style.display = "none";
    document.getElementById("addButton").style.display = "flex";
  }
});

//店名追加・削除関数
function addShop() {
  document.getElementById("addShopForm").style.display = "block";
  document.getElementById("overlay").style.display = "block";
}

function deleteShop() {
  document.getElementById("deleteShopForm").style.display = "block";
  document.getElementById("overlay").style.display = "block";
}

document.getElementById("submitShopButton").addEventListener("click", () => {
  const newShopName = document.getElementById("shopInput").value.trim();

  if (newShopName === "") {
    alert("店名を入力してください");
    return;
  }

  const shopNameSelect = document.getElementById("shopName");

  const isDuplicate = Array.from(shopNameSelect.options).some(
    (option) => option.value === newShopName,
  );

  if (isDuplicate) {
    alert("その店名は既に登録されています。");
    return;
  }

  const selectIds = ["shopName", "update-shopName", "deleteShopInput"];

  const userConfirmed = window.confirm(`${newShopName} を登録しますか？`);

  if (userConfirmed) {
    /* 店名配列に追加 */

    shops.push(newShopName);

    selectIds.forEach((id) => {
      const select = document.getElementById(id);

      const newOption = document.createElement("option");

      newOption.value = newShopName;
      newOption.textContent = newShopName;

      select.appendChild(newOption);

      const sortedOptions = Array.from(select.options).sort((a, b) =>
        a.textContent.localeCompare(b.textContent, "ja"),
      );

      select.innerHTML = "";

      sortedOptions.forEach((option) => select.appendChild(option));
    });

    alert(`${newShopName} を登録しました`);

    /* LocalStorage保存 */

    saveShops();

    document.getElementById("shopInput").value = "";

    document.getElementById("addShopForm").style.display = "none";
    document.getElementById("overlay").style.display = "none";
  }
});

document
  .getElementById("submitDeleteShopButton")
  .addEventListener("click", () => {
    // 削除対象の店名
    const shopToDelete = document.getElementById("deleteShopInput").value;

    // 対象のselect要素
    const selectIds = ["shopName", "update-shopName", "deleteShopInput"];

    const userConfirmed = window.confirm(`${shopToDelete} を削除しますか？`);

    if (userConfirmed) {
      /* ===========================
         shops配列から削除
      =========================== */

      const index = shops.indexOf(shopToDelete);

      if (index !== -1) {
        shops.splice(index, 1);
      }

      /* ===========================
         select要素から削除
      =========================== */

      selectIds.forEach((id) => {
        const select = document.getElementById(id);

        const options = Array.from(select.options);

        options.forEach((option, index) => {
          if (option.value === shopToDelete) {
            select.remove(index);
          }
        });
      });

      /* ===========================
         LocalStorage保存
      =========================== */

      saveShops();

      alert(`${shopToDelete} を削除しました`);
    }

    document.getElementById("deleteShopForm").style.display = "none";
    document.getElementById("overlay").style.display = "none";
  });

document.getElementById("cancelShopButton").addEventListener("click", () => {
  document.getElementById("addShopForm").style.display = "none";
  document.getElementById("overlay").style.display = "none";
});

document
  .getElementById("cancelDeleteShopButton")
  .addEventListener("click", () => {
    document.getElementById("deleteShopForm").style.display = "none";
    document.getElementById("overlay").style.display = "none";
  });
