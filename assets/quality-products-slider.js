// (function () {
//   // Load GSAP
//   function loadGSAP(cb) {
//     if (window.gsap) { cb(); return; }
//     var s = document.createElement('script');
//     s.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
//     s.onload = cb;
//     document.head.appendChild(s);
//   }

//   function initAll() {
//     document.querySelectorAll('.qps-section').forEach(initSection);
//   }

//   function initSection(el) {
//     var sectionId = el.id.replace('qps-', '');
//     var dataKey = '__QPS_DATA_' + sectionId.replace(/-/g, '_');
//     var data = window[dataKey];
//     if (!data) return;

//     var track = el.querySelector('#qps-track-' + sectionId);
//     var nameEl = el.querySelector('#qps-name-' + sectionId);
//     var locationEl = el.querySelector('#qps-location-' + sectionId);
//     var infoEl = el.querySelector('#qps-card-info, .qps-card-info');
//     if (!infoEl) infoEl = el.querySelector('.qps-card-info');
//     var cards = Array.from(track.querySelectorAll('.qps-card'));
//     var total = cards.length;
//     var current = 0; // which slide is center

//     // Positions array relative to center
//     // 0 = center, -1 = left, +1 = right, -2 = far-left, +2 = far-right, rest = hidden
//     function getPosName(offset) {
//       if (offset === 0) return 'center';
//       if (offset === -1 || offset === total - 1) return 'left';
//       if (offset === 1 || offset === -(total - 1)) return 'right';
//       if (offset === -2 || offset === total - 2) return 'far-left';
//       if (offset === 2 || offset === -(total - 2)) return 'far-right';
//       return 'hidden';
//     }

//     function getOffset(cardIndex) {
//       var o = cardIndex - current;
//       // normalize to -half..+half
//       while (o > total / 2) o -= total;
//       while (o < -total / 2) o += total;
//       return o;
//     }

//     function applyPositions() {
//       cards.forEach(function (card, i) {
//         var offset = getOffset(i);
//         card.setAttribute('data-pos', getPosName(offset));
//       });
//     }

//     // ── Info text update ──
//     function updateInfo(idx) {
//       if (!infoEl) return;
//       infoEl.classList.add('is-changing');
//       setTimeout(function () {
//         if (nameEl) nameEl.textContent = data.slides[idx].name || '';
//         if (locationEl) locationEl.textContent = data.slides[idx].location || '';
//         infoEl.classList.remove('is-changing');
//       }, 300);
//     }

//     function goTo(idx) {
//       idx = ((idx % total) + total) % total;
//       if (idx === current) return;
//       current = idx;
//       applyPositions();
//       updateInfo(current);
//     }

//     // ── Drag handling ──
//     var dragStartX = 0;
//     var dragCurrentX = 0;
//     var isDragging = false;
//     var THRESHOLD = 80; // px to trigger slide change

//     function onDragStart(x) {
//       isDragging = true;
//       dragStartX = x;
//       dragCurrentX = x;
//       track.classList.add('is-dragging');

//       // Enable live drag on center card
//       var centerCard = track.querySelector('[data-pos="center"]');
//       if (centerCard) centerCard.classList.add('is-live-drag');
//     }

//     function onDragMove(x) {
//       if (!isDragging) return;
//       dragCurrentX = x;
//       var diff = x - dragStartX;

//       // Live visual feedback on center card
//       var centerCard = track.querySelector('[data-pos="center"]');
//       if (centerCard) {
//         var rotate = diff * 0.02;
//         var clampedDiff = Math.max(-120, Math.min(120, diff));
//         centerCard.style.transform = 'translateX(' + clampedDiff * 0.4 + 'px) rotate(' + rotate + 'deg) scale(1)';
//       }
//     }

//     function onDragEnd() {
//       if (!isDragging) return;
//       isDragging = false;
//       track.classList.remove('is-dragging');

//       var centerCard = track.querySelector('[data-pos="center"]');
//       if (centerCard) {
//         centerCard.classList.remove('is-live-drag');
//         centerCard.style.transform = '';
//       }

//       var diff = dragCurrentX - dragStartX;
//       if (Math.abs(diff) >= THRESHOLD) {
//         if (diff < 0) {
//           goTo(current + 1); // drag left = next
//         } else {
//           goTo(current - 1); // drag right = prev
//         }
//       }
//     }

//     // Mouse events
//     track.addEventListener('mousedown', function (e) {
//       onDragStart(e.clientX);
//     });
//     window.addEventListener('mousemove', function (e) {
//       onDragMove(e.clientX);
//     });
//     window.addEventListener('mouseup', function () {
//       onDragEnd();
//     });

//     // Touch events
//     track.addEventListener('touchstart', function (e) {
//       onDragStart(e.touches[0].clientX);
//     }, { passive: true });
//     track.addEventListener('touchmove', function (e) {
//       onDragMove(e.touches[0].clientX);
//     }, { passive: true });
//     track.addEventListener('touchend', function () {
//       onDragEnd();
//     });

//     // Click on side cards to navigate
//     cards.forEach(function (card) {
//       card.addEventListener('click', function () {
//         var pos = card.getAttribute('data-pos');
//         if (pos === 'left' || pos === 'far-left') {
//           goTo(current - 1);
//         } else if (pos === 'right' || pos === 'far-right') {
//           goTo(current + 1);
//         }
//       });
//     });

//     // ── Scroll-triggered text animation ──
//     function initScrollAnim() {
//       var titleEl = el.querySelector('[data-qps-animate="title"]');
//       var descEl = el.querySelector('[data-qps-animate="desc"]');

//       if (!titleEl && !descEl) return;

//       var observer = new IntersectionObserver(function (entries) {
//         entries.forEach(function (entry) {
//           if (entry.isIntersecting) {
//             // Title first
//             if (titleEl) {
//               setTimeout(function () {
//                 titleEl.classList.add('qps-visible');
//               }, 0);
//             }
//             // Desc after title
//             if (descEl) {
//               setTimeout(function () {
//                 descEl.classList.add('qps-visible');
//               }, 200);
//             }
//             observer.disconnect();
//           }
//         });
//       }, { threshold: 0.2 });

//       observer.observe(el.querySelector('.qps-text-block'));
//     }

//     // ── Init ──
//     applyPositions();
//     initScrollAnim();
//   }

//   // Wait for DOM
//   if (document.readyState === 'loading') {
//     document.addEventListener('DOMContentLoaded', function () {
//       loadGSAP(initAll);
//     });
//   } else {
//     loadGSAP(initAll);
//   }
// })();


(function () {
  function loadGSAP(cb) {
    if (window.gsap) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
    s.onload = cb;
    document.head.appendChild(s);
  }

  function initAll() {
    document.querySelectorAll('.qps-section').forEach(initSection);
  }

  function initSection(el) {
    var sectionId  = el.id.replace('qps-', '');
    var dataKey    = '__QPS_DATA_' + sectionId.replace(/-/g, '_');
    var data       = window[dataKey];
    if (!data) return;

    var track      = el.querySelector('#qps-track-' + sectionId);
    var nameEl     = el.querySelector('#qps-name-' + sectionId);
    var locationEl = el.querySelector('#qps-location-' + sectionId);
    var infoEl     = el.querySelector('.qps-card-info');
    var cards      = Array.from(track.querySelectorAll('.qps-card'));
    var total      = cards.length;
    var current    = 0;

    // ── Position logic ──
    function getPosName(offset) {
      if (offset === 0) return 'center';
      if (offset === -1 || offset === total - 1) return 'left';
      if (offset === 1 || offset === -(total - 1)) return 'right';
      if (offset === -2 || offset === total - 2) return 'far-left';
      if (offset === 2 || offset === -(total - 2)) return 'far-right';
      return 'hidden';
    }

    function getOffset(cardIndex) {
      var o = cardIndex - current;
      while (o > total / 2) o -= total;
      while (o < -total / 2) o += total;
      return o;
    }

    function applyPositions() {
      cards.forEach(function (card, i) {
        card.setAttribute('data-pos', getPosName(getOffset(i)));
      });
    }

    // ── Info text update ──
    function updateInfo(idx) {
      if (!infoEl) return;
      infoEl.classList.add('is-changing');
      setTimeout(function () {
        if (nameEl) nameEl.textContent = data.slides[idx].name || '';
        if (locationEl) locationEl.textContent = data.slides[idx].location || '';
        infoEl.classList.remove('is-changing');
      }, 300);
    }

    function goTo(idx) {
      idx = ((idx % total) + total) % total;
      if (idx === current) return;
      current = idx;
      applyPositions();
      updateInfo(current);
    }

    // ── Drag cursor: follows mouse, rotates based on direction ──
    function initCenterCardCursor() {
      cards.forEach(function (card) {
        var hint = card.querySelector('.qps-drag-hint');
        if (!hint) return;

        var cardRect, hintX = 0, hintY = 0, targetX = 0, targetY = 0;
        var rafId = null;
        var isHovered = false;

        function lerp(a, b, t) { return a + (b - a) * t; }

        function animate() {
          if (!isHovered) return;
hintX = lerp(hintX, targetX, 0.5);
hintY = lerp(hintY, targetY, 0.5);
          hint.style.transform = 'translate(' + hintX + 'px, ' + hintY + 'px)';
          rafId = requestAnimationFrame(animate);
        }

        card.addEventListener('mouseenter', function () {
          if (card.getAttribute('data-pos') !== 'center') return;
          cardRect = card.getBoundingClientRect();
          isHovered = true;
          hint.style.opacity = '1';
          hint.style.visibility = 'visible';
          rafId = requestAnimationFrame(animate);
        });

        card.addEventListener('mouseleave', function () {
          isHovered = false;
          cancelAnimationFrame(rafId);
          // Reset position smoothly
          hint.style.transform = 'translate(0px, 0px)';
          hint.style.opacity = '0';
          // Reset arrow direction
          var leftArr  = hint.querySelector('.qps-arrow--left');
          var rightArr = hint.querySelector('.qps-arrow--right');
          if (leftArr)  leftArr.style.opacity  = '1';
          if (rightArr) rightArr.style.opacity = '1';
        });

        card.addEventListener('mousemove', function (e) {
          if (card.getAttribute('data-pos') !== 'center') return;
          cardRect = card.getBoundingClientRect();

          // Position relative to card center
          var cx = cardRect.left + cardRect.width  / 2;
          var cy = cardRect.top  + cardRect.height / 2;
          targetX = e.clientX - cx;
          targetY = e.clientY - cy;

          // Determine which side — show relevant arrow stronger
          var leftArr  = hint.querySelector('.qps-arrow--left');
          var rightArr = hint.querySelector('.qps-arrow--right');
          var halfW    = cardRect.width / 2;
          var relX     = e.clientX - cardRect.left;

          if (leftArr && rightArr) {
            if (relX < halfW) {
              // Left side
              leftArr.style.opacity  = '1';
              rightArr.style.opacity = '0.2';
            } else {
              // Right side
              leftArr.style.opacity  = '0.2';
              rightArr.style.opacity = '1';
            }
          }
        });

        // ── Smart click: left 50% → prev, right 50% → next ──
        card.addEventListener('click', function (e) {
          var pos = card.getAttribute('data-pos');
          if (pos === 'center') {
            cardRect = card.getBoundingClientRect();
            var relX = e.clientX - cardRect.left;
            if (relX < cardRect.width / 2) {
              goTo(current - 1);
            } else {
              goTo(current + 1);
            }
          } else if (pos === 'left' || pos === 'far-left') {
            goTo(current - 1);
          } else if (pos === 'right' || pos === 'far-right') {
            goTo(current + 1);
          }
        });
      });
    }

    // ── Drag handling ──
    var dragStartX  = 0;
    var dragCurrentX = 0;
    var isDragging  = false;
    var THRESHOLD   = 80;

    function onDragStart(x) {
      isDragging   = true;
      dragStartX   = x;
      dragCurrentX = x;
      track.classList.add('is-dragging');
      var centerCard = track.querySelector('[data-pos="center"]');
      if (centerCard) centerCard.classList.add('is-live-drag');
    }

    function onDragMove(x) {
      if (!isDragging) return;
      dragCurrentX = x;
      var diff = x - dragStartX;
      var centerCard = track.querySelector('[data-pos="center"]');
      if (centerCard) {
        var rotate      = diff * 0.02;
        var clampedDiff = Math.max(-120, Math.min(120, diff));
        centerCard.style.transform = 'translateX(' + clampedDiff * 0.4 + 'px) rotate(' + rotate + 'deg) scale(1)';
      }
    }

    function onDragEnd() {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-dragging');
      var centerCard = track.querySelector('[data-pos="center"]');
      if (centerCard) {
        centerCard.classList.remove('is-live-drag');
        centerCard.style.transform = '';
      }
      var diff = dragCurrentX - dragStartX;
      if (Math.abs(diff) >= THRESHOLD) {
        goTo(diff < 0 ? current + 1 : current - 1);
      }
    }

    track.addEventListener('mousedown',  function (e) { onDragStart(e.clientX); });
    window.addEventListener('mousemove', function (e) { onDragMove(e.clientX); });
    window.addEventListener('mouseup',   function ()  { onDragEnd(); });

    track.addEventListener('touchstart', function (e) { onDragStart(e.touches[0].clientX); }, { passive: true });
    track.addEventListener('touchmove',  function (e) { onDragMove(e.touches[0].clientX); },  { passive: true });
    track.addEventListener('touchend',   function ()  { onDragEnd(); });

    // ── Scroll text animation ──
    function initScrollAnim() {
      var titleEl = el.querySelector('[data-qps-animate="title"]');
      var descEl  = el.querySelector('[data-qps-animate="desc"]');
      if (!titleEl && !descEl) return;

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (titleEl) setTimeout(function () { titleEl.classList.add('qps-visible'); }, 0);
            if (descEl)  setTimeout(function () { descEl.classList.add('qps-visible'); }, 200);
            observer.disconnect();
          }
        });
      }, { threshold: 0.2 });

      observer.observe(el.querySelector('.qps-text-block'));
    }

    // ── Init ──
    applyPositions();
    initScrollAnim();
    initCenterCardCursor();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { loadGSAP(initAll); });
  } else {
    loadGSAP(initAll);
  }
})();