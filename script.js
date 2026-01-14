const gallery = document.querySelector(".gallery");
const photos = Array.from(document.querySelectorAll(".photo"));
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox__image");
const lightboxCaption = document.querySelector(".lightbox__caption");
const lightboxClose = document.querySelector(".lightbox__close");
const metaDate = document.querySelector('[data-role="date"]');
const metaLocation = document.querySelector('[data-role="location"]');
const metaEvent = document.querySelector('[data-role="event"]');

let ignoreClick = false;

const openLightbox = (img, caption, meta) => {
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt || "放大图片";
  lightboxCaption.textContent = caption || img.alt || "";
  metaDate.textContent = meta.date || "未知";
  metaLocation.textContent = meta.location || "未知";
  metaEvent.textContent = meta.event || "未知";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

const handleOpen = (photo) => {
  const img = photo.querySelector("img");
  const caption = photo.querySelector(".caption");
  const meta = {
    date: photo.dataset.date || "",
    location: photo.dataset.location || "",
    event: photo.dataset.event || "",
  };
  if (!img) {
    return;
  }
  openLightbox(img, caption ? caption.textContent : "", meta);
};

const parseDate = (value) => {
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time);
};

const buildMonthGroups = () => {
  if (!gallery) {
    return;
  }

  const sorted = photos.slice().sort((a, b) => {
    const dateA = parseDate(a.dataset.date);
    const dateB = parseDate(b.dataset.date);
    if (!dateA && !dateB) {
      return 0;
    }
    if (!dateA) {
      return 1;
    }
    if (!dateB) {
      return -1;
    }
    return dateA - dateB;
  });

  const fragment = document.createDocumentFragment();
  const groups = new Map();

  sorted.forEach((photo) => {
    const dateValue = photo.dataset.date || "";
    const parsed = parseDate(dateValue);
    let key = "unknown";
    let label = "未知时间";
    if (parsed) {
      const year = parsed.getFullYear();
      const month = parsed.getMonth() + 1;
      key = `${year}-${String(month).padStart(2, "0")}`;
      label = `${year}年${month}月`;
    }

    if (!groups.has(key)) {
      const group = document.createElement("div");
      group.className = "month-group";

      const title = document.createElement("h2");
      title.className = "month-title";
      title.textContent = label;

      const grid = document.createElement("div");
      grid.className = "month-grid";

      group.appendChild(title);
      group.appendChild(grid);
      fragment.appendChild(group);
      groups.set(key, grid);
    }

    groups.get(key).appendChild(photo);
  });

  gallery.innerHTML = "";
  gallery.appendChild(fragment);
};

buildMonthGroups();

photos.forEach((photo) => {
  photo.addEventListener("click", () => {
    if (ignoreClick) {
      return;
    }
    handleOpen(photo);
  });

  photo.addEventListener("touchend", (event) => {
    event.preventDefault();
    ignoreClick = true;
    handleOpen(photo);
    window.setTimeout(() => {
      ignoreClick = false;
    }, 400);
  });

  photo.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") {
      handleOpen(photo);
    }
  });
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("open")) {
    closeLightbox();
  }
});
