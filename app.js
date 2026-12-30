const nut = document.getElementById("nut-chao");
const thongBao = document.getElementById("thong-bao");
let soLanBam = 0;

nut.addEventListener("click", () => {
  soLanBam += 1;
  thongBao.textContent = `Bạn đã bấm nút ${soLanBam} lần.`;
});

const STORAGE_KEY = "vnbike_notes_v1";
const formGhiChu = document.getElementById("form-ghi-chu");
const oGhiChu = document.getElementById("o-ghi-chu");
const danhSach = document.getElementById("danh-sach-ghi-chu");

function taiGhiChu() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function luuGhiChu(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

let ghiChus = taiGhiChu();

function veDanhSach() {
  danhSach.replaceChildren();

  ghiChus.forEach((item) => {
    const li = document.createElement("li");
    li.className = "note-item";

    const span = document.createElement("span");
    span.textContent = item.text;

    const btnXoa = document.createElement("button");
    btnXoa.type = "button";
    btnXoa.className = "btn-xoa";
    btnXoa.textContent = "Xóa";
    btnXoa.addEventListener("click", () => {
      ghiChus = ghiChus.filter((g) => g.id !== item.id);
      luuGhiChu(ghiChus);
      veDanhSach();
    });

    li.append(span, btnXoa);
    danhSach.appendChild(li);
  });
}

formGhiChu.addEventListener("submit", (event) => {
  event.preventDefault();
  const noiDung = oGhiChu.value.trim();
  if (!noiDung) return;

  ghiChus.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text: noiDung,
  });

  luuGhiChu(ghiChus);
  veDanhSach();
  oGhiChu.value = "";
  oGhiChu.focus();
});

veDanhSach();