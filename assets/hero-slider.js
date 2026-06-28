document.addEventListener("DOMContentLoaded", function () {
  (function () {
    var gsapScript = document.createElement('script');
    gsapScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
    gsapScript.onload = initAllSliders;
    document.head.appendChild(gsapScript);

    function initAllSliders() {
      document.querySelectorAll('.hero-slider').forEach(initSlider);
    }

    function initSlider(el) {
      var sectionId  = el.id.replace('hero-slider-', '');
      var dataKey    = '__HS_DATA_' + sectionId.replace(/-/g, '_');
      var data       = window[dataKey];
      if (!data || !data.slides || data.slides.length < 2) return;

      var slides     = Array.from(el.querySelectorAll('.hs-slide'));
      var subtitleEl = el.querySelector('#hs-subtitle-' + sectionId);
      var headingEl  = el.querySelector('#hs-heading-'  + sectionId);
      var thumbImg   = el.querySelector('.hs-next-thumb .hs-thumb-img');
      var counterEl  = el.querySelector('#hs-current-'  + sectionId);
      var borderRect = el.querySelector('.hs-border-svg rect');
      var nextBtn    = el.querySelector('#hs-next-'     + sectionId);

      var current     = 0;
      var total       = slides.length;
      var animating   = false;
      var delay       = data.autoplay || 5000;
      var borderTween = null;
      var PERIMETER   = 264;
      var DURATION    = 1.4;
      var EASE        = 'power3.inOut';

      function pad(n) { return n < 10 ? '0' + n : '' + n; }
      function nextIdx(cur) { return (cur + 1) % total; }

      function getThumbUrl(slideIndex) {
        var slide = slides[slideIndex];
        return slide ? slide.getAttribute('data-thumb') : null;
      }

      function updateThumb(currentIdx) {
        if (!thumbImg) return;
        var ni = nextIdx(currentIdx);
        var url = getThumbUrl(ni);
        if (url) {
          thumbImg.src = url;
          thumbImg.style.display = 'block';
        }
      }

      // ── Build clip layers on next slide ──
      function buildClips(slide) {
        var img = slide.querySelector('.hs-slide__img');
        if (!img || slide.querySelector('.hs-clip-top')) return;

        var topWrap = document.createElement('div');
        topWrap.className = 'hs-clip-top';
        var topImg = document.createElement('img');
        topImg.src       = img.currentSrc || img.src;
        topImg.srcset    = img.srcset || '';
        topImg.sizes     = img.sizes  || '';
        topImg.className = 'hs-clip-img';
        topWrap.appendChild(topImg);

        var botWrap = document.createElement('div');
        botWrap.className = 'hs-clip-bottom';
        var botImg = document.createElement('img');
        botImg.src       = img.currentSrc || img.src;
        botImg.srcset    = img.srcset || '';
        botImg.sizes     = img.sizes  || '';
        botImg.className = 'hs-clip-img';
        botWrap.appendChild(botImg);

        slide.appendChild(topWrap);
        slide.appendChild(botWrap);
      }

      function hideClips(slide) {
        var t = slide.querySelector('.hs-clip-top');
        var b = slide.querySelector('.hs-clip-bottom');
        if (t) { t.style.visibility = 'hidden'; gsap.set(t, { y: '0%' }); }
        if (b) { b.style.visibility = 'hidden'; gsap.set(b, { y: '0%' }); }
      }

      // ── goTo: current stays, next slide OPENS from center (top comes from above, bottom from below) ──
      function goTo(nextI) {
        if (animating) return;
        animating = true;
        stopBorderTimer();
        textOut(subtitleEl, headingEl, null);

        var currentSlide = slides[current];
        var nextSlide    = slides[nextI];

        // Current slide stays behind
        currentSlide.style.zIndex = 2;

        // Next slide comes on top
        nextSlide.style.zIndex     = 3;
        nextSlide.style.visibility = 'visible';
        nextSlide.classList.add('active');

        // Build clips on next slide
        buildClips(nextSlide);

        var topClip = nextSlide.querySelector('.hs-clip-top');
        var botClip = nextSlide.querySelector('.hs-clip-bottom');

        // TOP clip starts ABOVE screen (-100%), animates DOWN to 0% (reveals top half)
        // BOTTOM clip starts BELOW screen (100%), animates UP to 0% (reveals bottom half)
        // Result: image OPENS from outside → center
        if (topClip) {
          topClip.style.visibility = 'visible';
          gsap.set(topClip, { y: '0%' });
        }
        if (botClip) {
          botClip.style.visibility = 'visible';
          gsap.set(botClip, { y: '0%' });
        }

        var tl = gsap.timeline({
          onComplete: function () {
            // Hide clips — base image of next slide takes over
            hideClips(nextSlide);

            currentSlide.classList.remove('active');
            currentSlide.style.visibility = 'hidden';
            currentSlide.style.zIndex = '';

            nextSlide.style.zIndex = 2;
            current   = nextI;
            animating = false;

            setTextContent(current);
            textIn(subtitleEl, headingEl, 0.1);
            updateThumb(current);
            updateCounter(current);
            startBorderTimer();
          }
        });

        tl.to(topClip, { y: '-100%', duration: DURATION, ease: EASE }, 0);
        tl.to(botClip, { y: '100%',  duration: DURATION, ease: EASE }, 0);
      }

      function advance() { goTo(nextIdx(current)); }

      // ── Text helpers ──
      function prepareTextEl(textEl) {
        if (!textEl || textEl.dataset.prepared) return;
        var words = textEl.textContent.trim().split(' ');
        textEl.innerHTML = words.map(function (w) {
          return '<span class="hs-word-wrap"><span class="hs-word">' + w + '</span></span>';
        }).join(' ');
        textEl.dataset.prepared = '1';
      }

      function getWords(textEl) {
        return textEl ? Array.from(textEl.querySelectorAll('.hs-word')) : [];
      }

      function textOut(sub, head, onDone) {
        var all = getWords(head).concat(getWords(sub));
        if (!all.length) { if (onDone) onDone(); return; }
        gsap.to(all, { y: '110%', opacity: 0, duration: 0.4, ease: 'power2.in', stagger: 0.02, onComplete: onDone });
      }

      function textIn(sub, head, delayOffset) {
        delayOffset = delayOffset || 0;
        gsap.fromTo(getWords(sub),
          { y: '110%', opacity: 0 },
          { y: '0%', opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.04, delay: delayOffset }
        );
        gsap.fromTo(getWords(head),
          { y: '110%', opacity: 0 },
          { y: '0%', opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: delayOffset + 0.1 }
        );
      }

      function setTextContent(idx) {
        var d = data.slides[idx];
        if (subtitleEl) {
          subtitleEl.removeAttribute('data-prepared');
          subtitleEl.textContent = d.subtitle || '';
          prepareTextEl(subtitleEl);
          gsap.set(getWords(subtitleEl), { y: '110%', opacity: 0 });
        }
        if (headingEl) {
          headingEl.removeAttribute('data-prepared');
          headingEl.textContent = d.heading || '';
          prepareTextEl(headingEl);
          gsap.set(getWords(headingEl), { y: '110%', opacity: 0 });
        }
      }

      function updateCounter(idx) {
        if (counterEl) counterEl.textContent = pad(idx + 1);
      }

      function startBorderTimer() {
        if (borderTween) borderTween.kill();
        if (!borderRect) return;
        gsap.set(borderRect, { strokeDashoffset: PERIMETER });
        borderTween = gsap.to(borderRect, {
          strokeDashoffset: 0, duration: delay / 1000, ease: 'none', onComplete: advance
        });
      }

      function stopBorderTimer() {
        if (borderTween) borderTween.kill();
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () { stopBorderTimer(); advance(); });
      }

      // ── INIT ──
      slides.forEach(function (s, i) {
        if (i === 0) {
          s.style.visibility = 'visible';
          s.classList.add('active');
          s.style.zIndex = '2';
        } else {
          s.style.visibility = 'hidden';
          s.classList.remove('active');
        }
      });

      prepareTextEl(subtitleEl);
      prepareTextEl(headingEl);
      gsap.set(getWords(subtitleEl), { y: '110%', opacity: 0 });
      gsap.set(getWords(headingEl),  { y: '110%', opacity: 0 });

      updateThumb(0);
      updateCounter(0);
      startBorderTimer();

      setTimeout(function () { textIn(subtitleEl, headingEl, 0); }, 400);
    }
  })();
});