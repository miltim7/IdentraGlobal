/* components/booking/booking.js */
document.addEventListener('DOMContentLoaded', function() {
    initBookingForm();
});

function initBookingForm() {
    const form = document.querySelector('.booking__form');
    const methodButtons = document.querySelectorAll('.booking__method');
    const input = document.querySelector('.booking__input');
    let selectedMethod = 'phone';
    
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