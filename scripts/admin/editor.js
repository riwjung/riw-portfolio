const byId = (id) => document.getElementById(id);
const form = byId("editor");
const select = byId("project");
const status = byId("status");
const fields = [...form.querySelectorAll("[data-field]")];
let root, projects, original, active;
let dirty = false;
let thumbnails = [];
const pendingImages = new Map();
const screens = byId("screens");
const coverFields = ["thumbnailImage", "heroImage"];

function loadCoverOptions(files, data) {
  for (const key of coverFields) {
    const picker = byId(key);
    picker.replaceChildren(new Option("อัตโนมัติ · ใช้รูปแรกที่แสดง", ""));
    for (const file of files) picker.add(new Option(file.name, file.name));
    picker.value = files.some((file) => file.name === data[key]) ? data[key] : "";
  }
}

screens.addEventListener("change", () => {
  for (const file of screens.files) {
    if (!validImage(file)) {
      status.textContent = "เลือกรูป PNG หรือ JPEG ขนาดไม่เกิน 15 MB";
      continue;
    }
    const url = URL.createObjectURL(file);
    const row = document.createElement("div");
    row.className = "asset";
    const image = document.createElement("img");
    image.src = url;
    image.alt = "";
    const name = document.createElement("span");
    name.textContent = file.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "นำออก";
    remove.setAttribute("aria-label", `นำรูป ${file.name} ออกจากรายการที่จะบันทึก`);
    remove.onclick = () => {
      pendingImages.delete(url);
      for (const key of coverFields) {
        const picker = byId(key);
        if (picker.value === url) picker.value = "";
        [...picker.options].find((option) => option.value === url)?.remove();
      }
      URL.revokeObjectURL(url);
      row.remove();
    };
    row.append(image, name, remove);
    byId("pendingImages").append(row);
    pendingImages.set(url, file);
    for (const key of coverFields) byId(key).add(new Option("รูปใหม่ · " + file.name, url));
    dirty = true;
  }
  screens.value = "";
});

const sectionNames = {
  overview: "Overview",
  impact: "Impact",
  diagram: "Use Case Diagram",
  application: "Application",
  gallery: "Screenshots",
  videos: "Videos",
  problem: "Problem",
  features: "Features",
  tech: "Tech",
  links: "Links",
};

function checkbox(container, text, value, checked, thumbnail) {
  const label = document.createElement("label");
  label.className = thumbnail ? "asset" : "toggle";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = value;
  input.checked = checked;
  label.append(input);
  if (thumbnail) {
    const image = document.createElement("img");
    image.src = thumbnail;
    image.alt = "";
    label.append(image);
  }
  label.append(text);
  container.append(label);
}

function addSection(section) {
  const card = document.createElement("section");
  card.dataset.id = section?.id ?? crypto.randomUUID();
  const title = document.createElement("h2");
  title.textContent = "หัวข้อเพิ่มเติม";
  card.append(title);
  for (const [key, title] of [
    ["heading", "ชื่อหัวข้อ"],
    ["body", "รายละเอียด"],
  ]) {
    const pair = document.createElement("div");
    pair.className = "pair";
    for (const lang of ["th", "en"]) {
      const label = document.createElement("label");
      label.textContent = title + (lang === "th" ? " ภาษาไทย" : " English");
      const input = document.createElement(key === "heading" ? "input" : "textarea");
      input.dataset.key = key + lang;
      input.required = true;
      input.value = section?.[key]?.[lang] ?? "";
      label.append(input);
      pair.append(label);
    }
    card.append(pair);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "ลบหัวข้อนี้";
  remove.onclick = () => {
    card.remove();
    dirty = true;
  };
  card.append(remove);
  byId("custom").append(card);
}

byId("add").onclick = () => {
  addSection();
  dirty = true;
};

function unchecked(container) {
  return [...byId(container).querySelectorAll("input:not(:checked)")].map((input) => input.value);
}

async function listImages(slug, hiddenImages) {
  const entries = [];
  try {
    const folder = await directory(root, ["public", "images", "projects", slug]);
    for await (const entry of folder.values()) {
      if (entry.kind === "file" && /\.(?:jpe?g|png)$/i.test(entry.name)) entries.push(entry);
    }
  } catch (error) {
    if (error.name !== "NotFoundError") throw error;
  }
  const files = await Promise.all(
    entries.sort((a, b) => a.name.localeCompare(b.name)).map((entry) => entry.getFile()),
  );
  for (const url of thumbnails) URL.revokeObjectURL(url);
  thumbnails = [];
  byId("images").replaceChildren();
  for (const file of files) {
    const url = URL.createObjectURL(file);
    thumbnails.push(url);
    checkbox(byId("images"), file.name, file.name, !hiddenImages.includes(file.name), url);
  }
  return files;
}

for (const group of fields) {
  for (const lang of ["th", "en"]) {
    const label = document.createElement("label");
    label.textContent = lang === "th" ? "ภาษาไทย" : "English";
    const input = document.createElement("textarea");
    input.name = group.dataset.field + lang;
    input.required = group.dataset.field !== "diagramDescription";
    label.append(input);
    group.append(label);
  }
}
async function directory(base, parts, create = false) {
  for (const name of parts) base = await base.getDirectoryHandle(name, { create });
  return base;
}
async function load() {
  const slug = select.value;
  const handle = await projects.getFileHandle(slug + ".json");
  const text = await (await handle.getFile()).text();
  const data = JSON.parse(text);
  if (data.slug !== slug) throw Error("ชื่อไฟล์กับ slug ไม่ตรงกัน");
  const files = await listImages(slug, data.hiddenImages ?? []);
  loadCoverOptions(files, data);
  byId("visibility").replaceChildren();
  for (const [key, label] of Object.entries(sectionNames)) {
    checkbox(byId("visibility"), label, key, !data.hiddenSections?.includes(key));
  }
  byId("custom").replaceChildren();
  for (const section of data.customSections ?? []) addSection(section);
  byId("removeDiagram").checked = false;
  byId("removeDiagram").disabled = !data.diagramImage;
  active = slug;
  original = text;
  for (const group of fields)
    for (const lang of ["th", "en"]) {
      form.elements[group.dataset.field + lang].value = data[group.dataset.field]?.[lang] ?? "";
    }
  byId("currentDiagram").textContent = data.diagramImage ? "มีแผนภาพแล้ว" : "ยังไม่มีแผนภาพ";
  for (const url of pendingImages.keys()) URL.revokeObjectURL(url);
  pendingImages.clear();
  byId("pendingImages").replaceChildren();
  screens.value = byId("diagram").value = "";
  byId("preview").href = "http://127.0.0.1:3010/th/projects/" + slug + "/";
  dirty = false;
}
byId("open").onclick = async () => {
  try {
    if (!window.showDirectoryPicker) throw Error("เปิดหน้านี้ด้วย Chrome หรือ Edge บนคอมพิวเตอร์");
    root = await window.showDirectoryPicker({ mode: "readwrite" });
    projects = await directory(root, ["content", "projects"]);
    select.replaceChildren();
    for await (const entry of projects.values()) {
      if (entry.kind !== "file" || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(entry.name)) continue;
      const data = JSON.parse(await (await entry.getFile()).text());
      select.add(new Option(data.title.th, entry.name.slice(0, -5)));
    }
    if (!select.length) throw Error("ไม่พบโปรเจกต์");
    await load();
    form.hidden = false;
    byId("open").hidden = true;
    status.textContent = "";
  } catch (error) {
    if (error.name !== "AbortError") status.textContent = error.message;
  }
};
select.onchange = async () => {
  if (dirty && !confirm("ออกจากโปรเจกต์นี้และทิ้งการแก้ไขที่ยังไม่ได้บันทึก?")) {
    select.value = active;
    return;
  }
  try {
    await load();
    status.textContent = "";
  } catch (error) {
    select.value = active;
    status.textContent = error.message;
  }
};
form.oninput = (event) => {
  if (event.target !== select) dirty = true;
};
async function write(handle, value) {
  const stream = await handle.createWritable();
  try {
    await stream.write(value);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
}
function validImage(file) {
  return ["image/png", "image/jpeg"].includes(file.type) && file.size <= 15 * 1024 * 1024;
}

async function prepare(file, kind) {
  if (!validImage(file)) throw Error("เลือกรูป PNG หรือ JPEG ขนาดไม่เกิน 15 MB");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const png = kind === "diagrams" || file.type === "image/png";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, png ? "image/png" : "image/jpeg", 0.88),
  );
  if (!blob) throw Error("แปลงรูปไม่สำเร็จ");
  const id = crypto.randomUUID();
  return {
    kind,
    blob,
    name: kind === "diagrams" ? id + ".png" : "upload-" + id + (png ? ".png" : ".jpg"),
  };
}
form.onsubmit = async (event) => {
  event.preventDefault();
  byId("fields").disabled = true;
  try {
    const data = JSON.parse(original);
    for (const group of fields) {
      const key = group.dataset.field;
      const en = form.elements[key + "en"].value.trim(),
        th = form.elements[key + "th"].value.trim();
      if (!en && !th && key === "diagramDescription") delete data[key];
      else if (!en || !th) throw Error("กรุณากรอกข้อความให้ครบทั้งสองภาษา");
      else data[key] = { en, th };
    }
    data.hiddenImages = unchecked("images");
    data.hiddenSections = unchecked("visibility");
    data.customSections = [...byId("custom").children].map((card) => {
      const localized = (key) =>
        Object.fromEntries(
          ["en", "th"].map((lang) => {
            const value = card.querySelector('[data-key="' + key + lang + '"]').value.trim();
            if (!value) throw Error("กรุณากรอกชื่อหัวข้อและรายละเอียดทั้งสองภาษา");
            return [lang, value];
          }),
        );
      return { id: card.dataset.id, heading: localized("heading"), body: localized("body") };
    });
    if (byId("removeDiagram").checked) delete data.diagramImage;
    const uploads = [];
    const diagram = byId("diagram").files[0];
    if (diagram) {
      const asset = await prepare(diagram, "diagrams");
      uploads.push(asset);
      data.diagramImage = asset.name;
    }
    const uploadedNames = new Map();
    for (const [url, file] of pendingImages) {
      const asset = await prepare(file, "projects");
      uploads.push(asset);
      uploadedNames.set(url, asset.name);
    }
    for (const key of coverFields) {
      const choice = byId(key).value;
      const name = uploadedNames.get(choice) ?? choice;
      if (data.hiddenImages.includes(name))
        throw Error("รูปปกที่เลือกถูกซ่อนอยู่ กรุณาเปิดให้แสดงหรือเลือกรูปอื่น");
      if (name) data[key] = name;
      else delete data[key];
    }
    await navigator.locks.request("riw-editor-" + active, async () => {
      const file = await projects.getFileHandle(active + ".json");
      if ((await (await file.getFile()).text()) !== original)
        throw Error("ไฟล์ถูกแก้ไขจากที่อื่น กรุณาเปิดโปรเจกต์ใหม่ก่อนบันทึก");
      const created = [];
      try {
        for (const asset of uploads) {
          const dir = await directory(root, ["public", "images", asset.kind, active], true);
          const handle = await dir.getFileHandle(asset.name, { create: true });
          created.push([dir, asset.name]);
          await write(handle, asset.blob);
        }
        await write(file, JSON.stringify(data, null, 2) + "\n");
      } catch (error) {
        await Promise.allSettled(created.map(([dir, name]) => dir.removeEntry(name)));
        throw error;
      }
    });
    await load();
    status.textContent = "บันทึกแล้ว เปิดหน้าโปรเจกต์เพื่อดูผล";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    byId("fields").disabled = false;
  }
};
