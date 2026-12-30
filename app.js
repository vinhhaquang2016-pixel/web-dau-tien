// Dữ liệu mẫu — thay bằng dữ liệu thật của bạn (hoặc xuất từ Excel/VBA)
const PIC_DATA = [
  { name: "Dung", done: 60, inProgress: 0 },
  { name: "Cuong", done: 22, inProgress: 0 },
  { name: "Bich", done: 21, inProgress: 0 },
  { name: "Nam", done: 8, inProgress: 4 },
  { name: "Dũng", done: 7, inProgress: 0 },
];

const totalDone = PIC_DATA.reduce((sum, item) => sum + item.done, 0);
const totalProgress = PIC_DATA.reduce((sum, item) => sum + item.inProgress, 0);
const totalTasks = totalDone + totalProgress;
const donePercent = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0;
const progressPercent = totalTasks ? Math.round((totalProgress / totalTasks) * 100) : 0;

// Cập nhật KPI
document.getElementById("kpi-total").textContent = String(totalTasks);
document.getElementById("kpi-done").textContent = String(totalDone);
document.getElementById("kpi-progress").textContent = String(totalProgress);
document.getElementById("donut-percent").textContent = `${donePercent}%`;

// Vẽ Donut SVG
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

// Dựng thanh ngang theo từng PIC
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

// Nút chia sẻ mẫu
document.getElementById("btn-share").addEventListener("click", () => {
  alert(`Tổng: ${totalTasks} | Hoàn thành: ${totalDone} (${donePercent}%) | Đang làm: ${totalProgress}`);
});
