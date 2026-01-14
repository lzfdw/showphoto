const photos = document.querySelectorAll(".photo");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox__image");
const lightboxCaption = document.querySelector(".lightbox__caption");
const lightboxClose = document.querySelector(".lightbox__close");

const openLightbox = (img, caption) => {
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt || "放大图片";
  lightboxCaption.textContent = caption || img.alt || "";
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
};

photos.forEach((photo) => {
  photo.addEventListener("click", () => {
    const img = photo.querySelector("img");
    const caption = photo.querySelector(".caption");
    openLightbox(img, caption ? caption.textContent : "");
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
