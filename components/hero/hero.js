/* components/hero/hero.js */
document.addEventListener('DOMContentLoaded', function() {
    const heroSlider = {
        track: document.getElementById('hero-slider-track'),
        dots: document.querySelectorAll('.hero__dot'),
        prevBtn: document.getElementById('hero-prev'),
        nextBtn: document.getElementById('hero-next'),
        currentSlide: 0,
        totalSlides: 3,
        isAnimating: false,
        autoplayTimer: null,
        autoplayDelay: 5000,
        isDragging: false,
        startX: 0,
        currentX: 0,
        initialTransform: 0,

        init() {
            if (!this.track) {
                console.warn('Hero slider track not found');
                return;
            }
            
            this.bindEvents();
            this.preloadImages();
            this.updateSlider();
            this.startAutoplay();
        },

        bindEvents() {
            this.dots.forEach((dot, index) => {
                dot.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (this.isAnimating) return;
                    this.goToSlide(index);
                });

                dot.addEventListener('focus', (e) => {
                    e.target.blur();
                });
            });

            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (this.isAnimating) return;
                    this.nextSlide();
                });
            }

            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (this.isAnimating) return;
                    this.prevSlide();
                });
            }

            document.addEventListener('keydown', (e) => {
                if (this.isAnimating || this.isDragging) return;
                
                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.prevSlide();
                }
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.nextSlide();
                }
            });

            this.track.addEventListener('mouseenter', () => {
                this.pauseAutoplay();
            });

            this.track.addEventListener('mouseleave', () => {
                this.resumeAutoplay();
            });

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    this.pauseAutoplay();
                } else {
                    this.resumeAutoplay();
                }
            });

            this.bindDragEvents();
            this.bindTouchEvents();
        },

        bindDragEvents() {
            this.track.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.startDrag(e.clientX);
                this.track.style.cursor = 'grabbing';
                this.track.style.userSelect = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (!this.isDragging) return;
                e.preventDefault();
                this.updateDrag(e.clientX);
            });

            document.addEventListener('mouseup', () => {
                if (this.isDragging) {
                    this.endDrag();
                    this.track.style.cursor = 'grab';
                    this.track.style.userSelect = '';
                }
            });

            this.track.addEventListener('dragstart', (e) => {
                e.preventDefault();
                return false;
            });

            this.track.addEventListener('selectstart', (e) => {
                if (this.isDragging) {
                    e.preventDefault();
                    return false;
                }
            });
        },

        bindTouchEvents() {
            this.track.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    this.startDrag(e.touches[0].clientX);
                }
            }, { passive: true });

            this.track.addEventListener('touchmove', (e) => {
                if (!this.isDragging || e.touches.length !== 1) return;
                e.preventDefault();
                this.updateDrag(e.touches[0].clientX);
            }, { passive: false });

            this.track.addEventListener('touchend', (e) => {
                if (this.isDragging) {
                    this.endDrag();
                }
            }, { passive: true });

            this.track.addEventListener('touchcancel', () => {
                if (this.isDragging) {
                    this.endDrag();
                }
            });
        },

        startDrag(clientX) {
            this.isDragging = true;
            this.startX = clientX;
            this.currentX = clientX;
            this.initialTransform = -this.currentSlide * 33.333;
            this.track.style.transition = 'none';
            this.pauseAutoplay();
        },

        updateDrag(clientX) {
            this.currentX = clientX;
            const diff = this.currentX - this.startX;
            const dragSensitivity = 0.5;
            const movePercent = (diff / window.innerWidth) * 33.333 * dragSensitivity;
            const newTransform = Math.max(-66.666, Math.min(0, this.initialTransform + movePercent));
            
            this.track.style.transform = `translateX(${newTransform}%)`;
        },

        endDrag() {
            this.isDragging = false;
            const diff = this.currentX - this.startX;
            const threshold = window.innerWidth * 0.1;

            if (Math.abs(diff) > threshold) {
                if (diff > 0 && this.currentSlide > 0) {
                    this.prevSlide();
                } else if (diff < 0 && this.currentSlide < this.totalSlides - 1) {
                    this.nextSlide();
                } else {
                    this.updateSlider();
                }
            } else {
                this.updateSlider();
            }
            
            this.resetAutoplay();
        },

        goToSlide(index) {
            if (index === this.currentSlide || index < 0 || index >= this.totalSlides) {
                return;
            }
            
            this.isAnimating = true;
            this.currentSlide = index;
            this.updateSlider();
            this.resetAutoplay();
            
            setTimeout(() => {
                this.isAnimating = false;
            }, 1100);
        },

        updateSlider() {
            const translateX = -this.currentSlide * 33.333;
            
            this.track.style.transition = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
            this.track.style.transform = `translateX(${translateX}%)`;
            
            this.dots.forEach((dot, index) => {
                dot.classList.toggle('hero__dot--active', index === this.currentSlide);
                dot.setAttribute('aria-pressed', index === this.currentSlide);
            });

            this.track.setAttribute('data-current-slide', this.currentSlide);
        },

        nextSlide() {
            const nextIndex = (this.currentSlide + 1) % this.totalSlides;
            this.goToSlide(nextIndex);
        },

        prevSlide() {
            const prevIndex = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
            this.goToSlide(prevIndex);
        },

        startAutoplay() {
            this.pauseAutoplay();
            this.autoplayTimer = setInterval(() => {
                if (!this.isAnimating && !this.isDragging && !document.hidden) {
                    this.nextSlide();
                }
            }, this.autoplayDelay);
        },

        pauseAutoplay() {
            if (this.autoplayTimer) {
                clearInterval(this.autoplayTimer);
                this.autoplayTimer = null;
            }
        },

        resumeAutoplay() {
            if (!this.autoplayTimer && !this.isDragging && !this.isAnimating) {
                this.startAutoplay();
            }
        },

        resetAutoplay() {
            this.pauseAutoplay();
            setTimeout(() => {
                if (!this.isDragging) {
                    this.resumeAutoplay();
                }
            }, 1500);
        },

        preloadImages() {
            const imageUrls = [
                'assets/images/баннер-1-.jpeg',
                'assets/images/баннер 2.jpg',
                'assets/images/баннер 3.png'
            ];

            imageUrls.forEach((url, index) => {
                const img = new Image();
                img.onload = () => {
                    console.log(`Hero image ${index + 1} loaded successfully`);
                };
                img.onerror = () => {
                    console.warn(`Failed to load hero image: ${url}`);
                };
                img.src = url;
            });
        },

        destroy() {
            this.pauseAutoplay();
            
            if (this.track) {
                this.track.style.transform = '';
                this.track.style.transition = '';
            }
            
            this.dots.forEach(dot => {
                dot.replaceWith(dot.cloneNode(true));
            });
            
            if (this.nextBtn) {
                this.nextBtn.replaceWith(this.nextBtn.cloneNode(true));
            }
            
            if (this.prevBtn) {
                this.prevBtn.replaceWith(this.prevBtn.cloneNode(true));
            }
        }
    };

    heroSlider.init();

    window.heroSlider = heroSlider;
});



























let mobileTitleIndex = 0;
const mobileTitles = document.querySelectorAll('.hero__mobile-title');

function changeMobileTitle() {
    if (window.innerWidth <= 768 && mobileTitles.length > 0) {
        mobileTitles[mobileTitleIndex].classList.remove('hero__mobile-title--active');
        
        mobileTitleIndex = (mobileTitleIndex + 1) % mobileTitles.length;
        
        mobileTitles[mobileTitleIndex].classList.add('hero__mobile-title--active');
    }
}

setInterval(changeMobileTitle, 4000);