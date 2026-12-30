// Dữ liệu đầu việc mẫu (có tên lệch dấu/hoa-thường để kiểm tra gộp)
const RAW_TASKS = [
  { pic: "Dung", title: "Homologation checklist A", status: "DONE" },
  { pic: "Dũng", title: "Homologation checklist B", status: "DONE" },
  { pic: "Cuong", title: "Emission test review", status: "DONE" },
  { pic: "Cường", title: "Brake report sign-off", status: "IN_PROGRESS" },
  { pic: "Bich", title: "Document archive", status: "DONE" },
  { pic: "Bích", title: "Noise test follow-up", status: "IN_PROGRESS" },
  { pic: "Nam", title: "VIN sample verification", status: "DONE" },
  { pic: "Nam", title: "Customs clearance note", status: "IN_PROGRESS" },
];

// Chuẩn hóa tên để gộp "Dung" + "Dũng", "Cuong" + "Cường", "Bich" + "Bích"
function normalizePicKey(name) {
  return String(name ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

// Ưu tiên giữ tên có dấu nếu gặp biến thể có dấu
function pickDisplayName(current, candidate) {
  const hasAccent = (s) => /[^\u0000-\u007f]/.test(s);
  if (!current) return candidate.trim();
  if (!hasAccent(current) && hasAccent(candidate)) return candidate.trim();
  return current;
}

function aggregateByPic(tasks) {
  const map = new Map();

  tasks.forEach((task) => {
    const key = normalizePicKey(task.pic);
    if (!key) return;

    const existing = map.get(key) || {
      key,
      name: "",
      done: 0,
      inProgress: 0,
    };

    existing.name = pickDisplayName(existing.name, task.pic);
    if (task.status === "DONE") {
      existing.done += 1;
    } else {
      existing.inProgress += 1;
    }

    map.set(key, existing);
  });

  return Array.from(map.values()).sort(
    (a, b) => (b.done + b.inProgress) - (a.done + a.inProgress)
  );
}

const PIC_DATA = aggregateByPic(RAW_TASKS);

// Cập nhật KPI & Donut
const totalDone = PIC_DATA.reduce((sum, item) => sum + item.done, 0);
const totalProgress = PIC_DATA.reduce((sum, item) => sum + item.inProgress, 0);
const totalTasks = totalDone + totalProgress;
const donePercent = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0;
const progressPercent = totalTasks ? Math.round((totalProgress / totalTasks) * 100) : 0;

document.getElementById("kpi-total").textContent = String(totalTasks);
document.getElementById("kpi-done").textContent = String(totalDone);
document.getElementById("kpi-progress").textContent = String(totalProgress);
document.getElementById("donut-percent").textContent = `${donePercent}%`;

const radius = 68;
const circumference = 2 * Math.PI * radius;
const doneLen = (donePercent / 100) * circumference;
const progressLen = (progressPercent / 100) * circumference;

const circleDone = document.querySelector(".donut-progress");
const circleRemaining = document.querySelector(".donut-remaining");
circleDone.style.strokeDasharray = `${doneLen} ${circumference}`;
circleDone.style.strokeDashoffset = "0";
circleRemaining.style.strokeDasharray = `${progressLen} ${circumference}`;
circleRemaining.style.strokeDashoffset = String(-doneLen);

// Dựng thanh ngang PIC (đã gộp tên trùng)
const picListEl = document.getElementById("pic-list");
const maxPicTotal = Math.max(...PIC_DATA.map((p) => p.done + p.inProgress), 1);

PIC_DATA.forEach((person) => {
  const sum = person.done + person.inProgress;
  const pct = sum ? Math.round((person.done / sum) * 100) : 0;

  const row = document.createElement("div");
  row.className = "pic-row";

  const meta = document.createElement("div");
  meta.className = "pic-meta";
  meta.innerHTML = `
    <span class="pic-name">${person.name}</span>
    <span class="pic-stats">${sum} tasks (${pct}% Done)</span>
  `;

  const track = document.createElement("div");
  track.className = "bar-track";

  if (person.done > 0) {
    const doneSeg = document.createElement("div");
    doneSeg.className = "bar-done";
    doneSeg.style.width = `${(person.done / maxPicTotal) * 100}%`;
    doneSeg.textContent = String(person.done);
    track.appendChild(doneSeg);
  }

  if (person.inProgress > 0) {
    const progSeg = document.createElement("div");
    progSeg.className = "bar-progress";
    progSeg.style.width = `${(person.inProgress / maxPicTotal) * 100}%`;
    progSeg.textContent = String(person.inProgress);
    track.appendChild(progSeg);
  }

  row.append(meta, track);
  picListEl.appendChild(row);
});

// Nút ẩn/hiện Analytics
const btnToggle = document.getElementById("btn-toggle-analytics");
const analyticsBody = document.getElementById("analytics-body");
btnToggle.addEventListener("click", () => {
  const isHidden = analyticsBody.classList.toggle("is-hidden");
  btnToggle.textContent = isHidden ? "Show Analytics" : "Hide Analytics";
});

// Bộ lọc theo PIC (đã gộp), trạng thái và từ khóa
const filterPic = document.getElementById("filter-pic");
const filterStatus = document.getElementById("filter-status");
const filterKeyword = document.getElementById("filter-keyword");
const btnResetFilter = document.getElementById("btn-reset-filter");
const taskTbody = document.getElementById("task-tbody");
const resultCount = document.getElementById("result-count");

PIC_DATA.forEach((person) => {
  const opt = document.createElement("option");
  opt.value = person.key;
  opt.textContent = person.name;
  filterPic.appendChild(opt);
});

function renderFilteredTasks() {
  const selectedPic = filterPic.value;
  const selectedStatus = filterStatus.value;
  const keyword = normalizePicKey(filterKeyword.value);

  const filtered = RAW_TASKS.filter((task) => {
    const taskKey = normalizePicKey(task.pic);
    const matchPic = selectedPic === "ALL" || taskKey === selectedPic;
    const matchStatus = selectedStatus === "ALL" || task.status === selectedStatus;
    const matchKeyword =
      !keyword ||
      taskKey.includes(keyword) ||
      normalizePicKey(task.title).includes(keyword);
    return matchPic && matchStatus && matchKeyword;
  });

  taskTbody.replaceChildren();
  resultCount.textContent = `${filtered.length} / ${RAW_TASKS.length} tasks`;

  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "Không có công việc khớp bộ lọc.";
    tr.appendChild(td);
    taskTbody.appendChild(tr);
    return;
  }

  filtered.forEach((task) => {
    const displayPic =
      PIC_DATA.find((p) => p.key === normalizePicKey(task.pic))?.name || task.pic;

    const tr = document.createElement("tr");

    const tdPic = document.createElement("td");
    tdPic.textContent = displayPic;

    const tdTitle = document.createElement("td");
    tdTitle.textContent = task.title;

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    const isDone = task.status === "DONE";
    badge.className = `status-pill ${isDone ? "status-done" : "status-progress"}`;
    badge.textContent = isDone ? "Completed" : "In Progress";
    tdStatus.appendChild(badge);

    tr.append(tdPic, tdTitle, tdStatus);
    taskTbody.appendChild(tr);
  });
}

filterPic.addEventListener("change", renderFilteredTasks);
filterStatus.addEventListener("change", renderFilteredTasks);
filterKeyword.addEventListener("input", renderFilteredTasks);

btnResetFilter.addEventListener("click", () => {
  filterPic.value = "ALL";
  filterStatus.value = "ALL";
  filterKeyword.value = "";
  renderFilteredTasks();
});

renderFilteredTasks();

// Nút chia sẻ mẫu
document.getElementById("btn-share").addEventListener("click", () => {
  alert(`Tổng: ${totalTasks} | Hoàn thành: ${totalDone} (${donePercent}%) | Đang làm: ${totalProgress}`);
});
