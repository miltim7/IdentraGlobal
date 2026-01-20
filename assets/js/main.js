/* assets/js/main.js */
document.addEventListener('DOMContentLoaded', function() {
    initHeroSlider();
    initProductsAnimation();
    initContactsAnimation();
    initMapAnimation();
    initBookingAnimation();
    initBookingForm();
    initAnimations();
    initSmoothScroll();
});

function initContactsAnimation() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const contactsContainer = document.querySelector('.contacts__container');
    if (contactsContainer) {
        observer.observe(contactsContainer);
    }
}

function initMapAnimation() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const mapContainer = document.querySelector('.map__container');
    if (mapContainer) {
        observer.observe(mapContainer);
    }
}

function initBookingAnimation() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const bookingContainer = document.querySelector('.booking__container');
    if (bookingContainer) {
        observer.observe(bookingContainer);
    }
}

function initBookingForm() {
    const form = document.querySelector('.booking__form');
    const methodButtons = document.querySelectorAll('.booking__method');
    const input = document.querySelector('.booking__input');
    let selectedMethod = 'phone';
    
    if (!form) return;
    
    methodButtons.forEach(button => {
        button.addEventListener('click', function() {
            methodButtons.forEach(btn => btn.classList.remove('booking__method--active'));
            this.classList.add('booking__method--active');
            
            selectedMethod = this.getAttribute('data-method');
            updateBookingPlaceholder(selectedMethod);
        });
    });
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const value = input.value.trim();
        
        if (!value) {
            alert('Пожалуйста, введите номер телефона или ник');
            return;
        }
        
        const bookingData = {
            method: selectedMethod,
            contact: value,
            page: 'booking',
            timestamp: new Date().toISOString()
        };
        
        sendBookingRequest(bookingData);
    });
    
    function updateBookingPlaceholder(method) {
        switch(method) {
            case 'whatsapp':
                input.placeholder = 'Введите номер для WhatsApp';
                input.type = 'tel';
                break;
            case 'telegram':
                input.placeholder = 'Введите ник в Telegram (@username)';
                input.type = 'text';
                break;
            case 'phone':
            default:
                input.placeholder = 'Введите номер телефона';
                input.type = 'tel';
                break;
        }
    }
    
    function sendBookingRequest(data) {
        console.log('Заявка на консультацию:', data);
        
        fetch('/send_form.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                alert('Заявка отправлена! Специалист свяжется с вами в течение 24 часов.');
                resetBookingForm();
            } else {
                alert('Произошла ошибка при отправке. Попробуйте еще раз.');
                console.error('Error:', result.message);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Произошла ошибка при отправке. Попробуйте еще раз.');
        });
    }
    
    function resetBookingForm() {
        form.reset();
        updateBookingPlaceholder('phone');
        methodButtons.forEach(btn => btn.classList.remove('booking__method--active'));
        methodButtons[0].classList.add('booking__method--active');
        selectedMethod = 'phone';
    }
}

function initProductsAnimation() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const productSections = document.querySelectorAll('.products__section');
    productSections.forEach(section => {
        observer.observe(section);
    });
}

function initHeroSlider() {
    const slider = {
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
            if (!this.track) return;
            
            this.bindEvents();
            this.startAutoplay();
            this.updateSlider();
        },

        bindEvents() {
            this.dots.forEach((dot, index) => {
                dot.addEventListener('click', () => {
                    if (this.isAnimating) return;
                    this.goToSlide(index);
                });
            });

            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => {
                    if (this.isAnimating) return;
                    this.nextSlide();
                });
            }

            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => {
                    if (this.isAnimating) return;
                    this.prevSlide();
                });
            }

            this.track.addEventListener('mouseenter', () => this.pauseAutoplay());
            this.track.addEventListener('mouseleave', () => this.resumeAutoplay());

            this.bindDragEvents();
            this.bindTouchEvents();
        },

        bindDragEvents() {
            this.track.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.startDrag(e.clientX);
                this.track.style.cursor = 'grabbing';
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
                }
            });

            /* assets/js/main.js - продолжение */
            this.track.addEventListener('dragstart', (e) => e.preventDefault());
        },

        bindTouchEvents() {
            this.track.addEventListener('touchstart', (e) => {
                this.startDrag(e.touches[0].clientX);
            }, { passive: false });

            this.track.addEventListener('touchmove', (e) => {
                if (!this.isDragging) return;
                e.preventDefault();
                this.updateDrag(e.touches[0].clientX);
            }, { passive: false });

            this.track.addEventListener('touchend', () => {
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
            const movePercent = (diff / window.innerWidth) * 33.333;
            const newTransform = this.initialTransform + movePercent;
            
            this.track.style.transform = `translateX(${newTransform}%)`;
        },

        endDrag() {
            this.isDragging = false;
            const diff = this.currentX - this.startX;
            const threshold = window.innerWidth * 0.15;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    this.prevSlide();
                } else {
                    this.nextSlide();
                }
            } else {
                this.updateSlider();
            }
            
            this.resetAutoplay();
        },

        goToSlide(index) {
            if (index === this.currentSlide) return;
            
            this.isAnimating = true;
            this.currentSlide = index;
            this.updateSlider();
            this.resetAutoplay();
            
            setTimeout(() => {
                this.isAnimating = false;
            }, 1000);
        },

        updateSlider() {
            this.track.style.transition = 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)';
            this.track.style.transform = `translateX(-${this.currentSlide * 33.333}%)`;
            
            this.dots.forEach((dot, index) => {
                dot.classList.toggle('hero__dot--active', index === this.currentSlide);
            });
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
            this.autoplayTimer = setInterval(() => {
                if (!this.isAnimating && !this.isDragging) {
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
            if (!this.autoplayTimer && !this.isDragging) {
                this.startAutoplay();
            }
        },

        resetAutoplay() {
            this.pauseAutoplay();
            setTimeout(() => this.resumeAutoplay(), 1000);
        }
    };

    slider.init();

    const preloadImages = [
        'assets/images/баннер-1-.jpeg',
        'assets/images/баннер 2.jpg',
        'assets/images/баннер 3.png'
    ];

    preloadImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    setTimeout(() => {
        const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-in');
        animatedElements.forEach(el => observer.observe(el));
    }, 100);
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}