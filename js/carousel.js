document.addEventListener("DOMContentLoaded", () => {
  const swiper = new Swiper(".mySwiper", {
    slidesPerView: 1,
    spaceBetween: 20,
    loop: true,
    grabCursor: true,
    watchSlidesProgress: true,
    loopPreventsSlide: false,

    autoplay: {
      delay: 2500,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },

    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },

    breakpoints: {
      768: { slidesPerView: 2, slidesPerGroup: 2 },
      991: { slidesPerView: 6, slidesPerGroup: 1 },
      1024: { slidesPerView: 4 },
      1400: { slidesPerView: 6 },
    },
  });

  // 👇 FIX para iPhone (iOS)
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isIOS) {
    setInterval(() => {
      swiper.slideNext();
    }, 2500);
  }
});
