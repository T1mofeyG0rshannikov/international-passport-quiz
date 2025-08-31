var modalIndex = 0;
var progressBarPercent = 0;

function setInstruction(newModalName){
	document.querySelectorAll(".instructions span").forEach(i => {
		if ($(i).attr("data-modal") === newModalName){
			i.style.display = "block"
		} else{
			i.style.display = "none"
		}
	})
}
// Флаг для отслеживания перезаписи данных
window.isRewritingData = false;


// Флаг для отслеживания начат ли опрос
var starttedKviz = false;

// Флаг для предотвращения автоматического закрытия modalinteres
window.preventAutoCloseModalInteres = false;

// Добавляем глобальный флаг для отслеживания открытия modalOtherText
var isOtherTextModalOpening = false;

// Добавляем глобальный флаг для блокировки всех модальных окон
var isModalOperationInProgress = false;

// Создаем очередь для модальных окон
var modalQueue = [];

function main(firstPageId){
	setTimeout(() => {
		if (!starttedKviz){
			$('.open-modal').click()
		}
	}, 500)
	initDataFields(document.getElementById(firstPageId))
}

async function sendAnswer(quiz, field, value){
    console.log(
        `
        
        `
    );
	const response = await answerAPI(quiz, q, field, value)
	
	if (response.status !== 201){
		console.log(`Ошибка при отправке ответа на сервер. Продолжаем работу квиза локально.`);
		return;
	}
}
// Функция для безопасного открытия модального окна
function safeShowModal(modalId, params, zoom=true) {
    console.log("safeShowModal: Запрос на открытие модального окна", modalId);
    
    // Если уже выполняется операция с модальным окном, добавляем в очередь
    if (isModalOperationInProgress) {
        console.log("safeShowModal: Операция с модальным окном уже выполняется, добавляем в очередь", modalId);
        modalQueue.push({id: modalId, params: params});
        return;
    }
    
    // Устанавливаем флаг, что операция с модальным окном выполняется
    isModalOperationInProgress = true;
    
    // Сначала проверяем существование модального окна
    const modalElement = document.getElementById(modalId);
    if (!modalElement) {
        console.error("safeShowModal: Модальное окно с ID", modalId, "не найдено");
        isModalOperationInProgress = false;
        processModalQueue();
        return;
    }

	initDataFields(modalElement)
    
    // Проверяем, не открыто ли уже это модальное окно
    if ($(modalElement).hasClass("active")) {
        console.log("safeShowModal: Модальное окно", modalId, "уже открыто, пропускаем");
        isModalOperationInProgress = false;
        processModalQueue();
        return;
    }
	// Закрываем все текущие модальные окна
	if (zoom){
		$(".modal").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
	} else{
		$(".modal").removeClass("active").removeClass("zoom-in")
	}
    
    console.log("safeShowModal: Ждем закрытия всех модальных окон перед открытием", modalId);
    
    // Ждем закрытия всех модальных окон
    setTimeout(() => {
        // Проверяем, что все модальные окна закрыты
        if ($(".modal.active").length > 0) {
            console.warn("safeShowModal: Обнаружены активные модальные окна, принудительно закрываем их");
			
			if (zoom){
				$(".modal.active").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
			} else{
				$(".modal.active").removeClass("active").removeClass("zoom-in");
			}
            
            // Добавляем дополнительную задержку
            setTimeout(() => {
                // Активируем модальное окно напрямую без дополнительного showModalAtTop
				if (zoom){
					$(modalElement).addClass("active").addClass("zoom-in").removeClass("zoom-out");
				} else{
					$(modalElement).addClass("active").removeClass("zoom-out");
				}

                $("body").addClass("body_modal");
                
                console.log("safeShowModal: Модальное окно", modalId, "успешно открыто");
                
                // Обновляем прогресс-бар
                updateProgressBar();
                
                // Сбрасываем флаг через 500 мс после открытия
                setTimeout(() => {
                    isModalOperationInProgress = false;
                    console.log("safeShowModal: Операция с модальным окном завершена, сброшен флаг");
                    
                    // Проверяем очередь
                    processModalQueue();
                }, 500);
            }, 300);
        } else {
            // Активируем модальное окно напрямую без дополнительного showModalAtTop
			if (zoom){
				$(modalElement).addClass("active").addClass("zoom-in").removeClass("zoom-out");
			} else{
				$(modalElement).addClass("active").removeClass("zoom-out");
			}

			$("body").addClass("body_modal");
            
            console.log("safeShowModal: Модальное окно", modalId, "успешно открыто");
            
            // Обновляем прогресс-бар
            updateProgressBar();
            
            // Сбрасываем флаг через 500 мс после открытия
            setTimeout(() => {
                isModalOperationInProgress = false;
                console.log("safeShowModal: Операция с модальным окном завершена, сброшен флаг");
                
                // Проверяем очередь
                processModalQueue();
            }, 500);
        }
    }, 300);

	setTimeout(() => {
		const textarea = modalElement.querySelector("textarea"); // Уточняем селектор класса
		if (textarea) {
		textarea.focus();
		} else {
		console.error("TextArea not found in modal!");
		}

		const required = checkRequiredCompleted($(modalElement))
		modalElement.closest('.modal').querySelector(".next-modal").disabled = !required;
	}, 400);
}

// Функция для обработки очереди модальных окон
function processModalQueue() {
    // Если в очереди есть модальные окна, открываем первое
    if (modalQueue.length > 0) {
        const nextModal = modalQueue.shift();
        console.log("processModalQueue: Обработка следующего модального окна из очереди", nextModal.id);
        safeShowModal(nextModal.id, nextModal.params);
    }
}

// Функция для открытия модального окна вверху экрана
function showModalAtTop(modalId) {
    console.log("showModalAtTop: Открываем модальное окно", modalId);
    setInstruction(modalId)
    // Проверка на null или undefined
    if (modalId === null || modalId === undefined) {
        console.error("showModalAtTop: Ошибка - modalId равен null или undefined");
        // Пытаемся найти модальное окно успеха напрямую
        const successModal = document.querySelector(".modal_success");
        if (successModal) {
            console.log("showModalAtTop: Найдено модальное окно успеха, используем его");
            modalId = successModal;
        } else {
            console.error("showModalAtTop: Не удалось найти модальное окно успеха");
            return;
        }
    }
    
    // Если передан объект, а не ID, получаем ID
    if (typeof modalId === 'object' && modalId !== null) {
        if (modalId.id) {
            console.log("showModalAtTop: Получен объект с ID:", modalId.id);
            modalId = modalId.id;
        } else if (modalId.className && modalId.className.includes('modal_success')) {
            // Для модального окна успеха, которое может не иметь ID
            console.log("showModalAtTop: Получен объект модального окна успеха без ID");
            // Используем сам объект
            const modalElement = modalId;
            
            // Убедимся, что все остальные модалки закрыты
            $(".modal.active").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
            
            // Активируем модальное окно
            $(modalElement).addClass("active").addClass("zoom-in").removeClass("zoom-out");
            $("body").addClass("body_modal");
            
            console.log("showModalAtTop: Модальное окно успеха активировано напрямую");

			setTimeout(() => {
				const textarea = modalElement.querySelector("textarea"); // Уточняем селектор класса
				console.log(modalElement)
				console.log(textarea, "textarea")
				if (textarea) {
				textarea.focus();
				} else {
				console.error("TextArea not found in modal!");
				}
			}, 100);

            return;
        } else {
            console.error("showModalAtTop: Получен объект без ID и не является модальным окном успеха");
            return;
        }
    }
    
    // Проверяем, что ID определен
    if (!modalId) {
        console.error("showModalAtTop: Ошибка - не указан ID модального окна");
        return;
    }
    
    // Если ID не содержит #, добавляем его
    if (modalId.charAt(0) !== '#') {
        modalId = modalId;
    } else {
        modalId = modalId.substring(1); // Убираем # если он есть
    }
    
    console.log("showModalAtTop: Ищем модальное окно с ID:", modalId);
    
    // Проверяем существование модального окна
    const modalElement = document.getElementById(modalId);
    if (!modalElement) {
        console.error("showModalAtTop: Ошибка - модальное окно с ID", modalId, "не найдено");
        
        // Специальная обработка для модального окна успеха
        if (modalId === "modal_success" || modalId === "modal-success") {
            const successModal = document.querySelector(".modal_success");
            if (successModal) {
                console.log("showModalAtTop: Найдено модальное окно успеха по классу, используем его");
                
                // Убедимся, что все остальные модалки закрыты
                $(".modal.active").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
                
                // Активируем модальное окно
                $(successModal).addClass("active").addClass("zoom-in").removeClass("zoom-out");
                $("body").addClass("body_modal");
                
                console.log("showModalAtTop: Модальное окно успеха активировано по классу");
                return;
            }
        }
        
        return;
    }

	initDataFields(modalElement)
    
    // Проверяем, не открыто ли уже это модальное окно
    if ($(modalElement).hasClass("active")) {
        console.log("showModalAtTop: Модальное окно", modalId, "уже открыто, пропускаем");
        return;
    }
    
    // Активируем модальное окно напрямую без анимации
    $(modalElement).addClass("active").addClass("zoom-in").removeClass("zoom-out");
    $("body").addClass("body_modal");
    
    // Проверяем, успешно ли открылось модальное окно
    setTimeout(() => {
        if (!$(modalElement).hasClass("active")) {
            console.error("showModalAtTop: Модальное окно", modalId, "не открылось! Пробуем еще раз.");
            $(modalElement).addClass("active").addClass("zoom-in").removeClass("zoom-out");
        } else {
            console.log("showModalAtTop: Модальное окно", modalId, "успешно открыто");
        }
        
        // Обновляем прогресс-бар
        updateProgressBar();
    }, 100);

	setTimeout(() => {
		const textarea = modalElement.querySelector("textarea"); // Уточняем селектор класса
		console.log(modalElement)
		console.log(textarea, "textarea")
		if (textarea) {
		textarea.focus();
		} else {
		console.error("TextArea not found in modal!");
		}
		const required = checkRequiredCompleted($(modalElement))
		modalElement.closest('.modal').querySelector(".next-modal").disabled = !required;
	}, 100);
}

// Функция для центрирования модального окна при открытой клавиатуре
function centerModalWithKeyboard(modalElement) {
	if (!modalElement) return;
	
	// Центрируем модальное окно
	modalElement.style.alignItems = 'center';
	modalElement.style.justifyContent = 'center';
	modalElement.style.paddingTop = '0';
	
	// Находим контент модального окна
	const modalContent = modalElement.querySelector('.modal__content');
	if (modalContent) {
		modalContent.style.margin = 'auto';
		modalContent.style.position = 'relative';
		modalContent.style.top = '0';
		modalContent.style.transform = 'none';
		modalContent.style.maxHeight = '90vh';
		modalContent.style.overflowY = 'auto';
	}
	
	// Принудительно прокручиваем окно вверх
	window.scrollTo(0, 0);
}

// Функция для принудительного позиционирования модальных окон вверху на iOS
function fixiOSModalPosition(modalElement) {
	const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
	if (isIOS && modalElement) {
		// Прокрутка страницы вверх
		window.scrollTo(0, 0);
		
		// Принудительно устанавливаем позицию вверху
		modalElement.style.alignItems = 'flex-start';
		modalElement.style.paddingTop = '30px';
		
		// Получаем контент модального окна
		const modalContent = modalElement.querySelector('.modal__content');
		if (modalContent) {
			modalContent.style.marginTop = '20px';
			modalContent.style.position = 'relative';
			modalContent.style.top = '0';
		}
		
	}
}

// Функция для обработки всех модальных окон
function fixAllModals() {
	const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
	if (isIOS) {
		// Применяем стили ко всем модальным окнам
		document.querySelectorAll('.modal').forEach(function(modal) {
			modal.style.alignItems = 'flex-start';
			modal.style.paddingTop = '30px';
			
			const modalContent = modal.querySelector('.modal__content');
			if (modalContent) {
				modalContent.style.marginTop = '20px';
				modalContent.style.position = 'relative';
				modalContent.style.top = '0';
			}
		});
	}
}

function closeModal(event){
	console.log("closeModal: Закрываем все модальные окна");
	
	// Если передано событие, предотвращаем его действие по умолчанию
	if (event && event.preventDefault) {
		event.preventDefault();
	}
	
	// Если уже выполняется операция с модальным окном, пропускаем
	if (isModalOperationInProgress) {
		console.log("closeModal: Операция с модальным окном уже выполняется, пропускаем");
		return;
	}
	
	// Устанавливаем флаг, что операция с модальным окном выполняется
	isModalOperationInProgress = true;
	
	// Очищаем очередь модальных окон
	modalQueue = [];
	
	// Сбрасываем флаг открытия модального окна ввода текста
	if (isOtherTextModalOpening) {
		console.log("closeModal: Сбрасываем флаг открытия modalOtherText");
		isOtherTextModalOpening = false;
	}
	
	// Немедленно убираем классы active и zoom-in со всех модальных окон
	$(".modal").removeClass("active").removeClass("zoom-in").addClass("zoom-out");

	// Добавляем задержку для полного завершения анимации закрытия
	setTimeout(() => {
		// Повторно проверяем и закрываем все модальные окна
		$(".modal").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
		
		// Восстанавливаем прокрутку основного контента
		$("body").removeClass("body_modal");
		document.body.style.overflow = '';
		
		// Сбрасываем флаг перезаписи данных
		if (window.isRewritingData) {
			console.log("closeModal: Сбрасываем флаг перезаписи данных");
			window.isRewritingData = false;
		}
		
		// Сбрасываем флаг предотвращения автоматического закрытия
		if (window.preventAutoCloseModalInteres) {
			console.log("closeModal: Сбрасываем флаг предотвращения автоматического закрытия");
			window.preventAutoCloseModalInteres = false;
		}
		
		// Проверяем, что все модальные окна действительно закрыты
		if ($(".modal.active").length > 0) {
			console.warn("closeModal: Обнаружены модальные окна, которые не закрылись:", 
				$(".modal.active").map(function() { return this.id; }).get());
			// Принудительно закрываем все активные модальные окна
			$(".modal.active").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
		}
		
		progressBarPercent = 0;
		modalIndex = 0;
		updateProgressBar();
		
		// Сбрасываем флаг операции с модальным окном
		isModalOperationInProgress = false;
		console.log("closeModal: Операция с модальным окном завершена, сброшен флаг");
	}, 300);
}

function resetAllRadioButtons() {
    // Находим и сбрасываем все радиокнопки во всех модальных окнах
    $('.modal').find('input[type="radio"]').prop('checked', false);
}

//progressbar
var progressBarPercent = 0;
function updateProgressBar(forward=true) {
	var $modals = $('.modal');
	var $activeModal = $modals.filter('.active');
	var index = $modals.index($activeModal);
	$activeModal.closest('form').trigger('reset')

	console.log(modalIndex)
	if (index !== -1) {
		console.log(((modalIndex) / (pages - 1)) * 100)
		console.log(progressBarPercent)
		var percent = ((modalIndex) / (pages - 1)) * 100
		progressBarPercent = percent;
		console.log(progressBarPercent)

		if (forward){
			setTimeout(() => {
				for (let i = 0; i < pages; i++){
					if (i <= modalIndex){
						$(document.querySelectorAll('.progressbar path')[i]).attr("fill", '#008cd4')
					} else{
						$(document.querySelectorAll('.progressbar path')[i]).attr("fill", '#e8e8e8')
					}
				}
			}, 100)
			
			$(document).find('.progressbar__value').css('width', progressBarPercent + '%');
		} else{
			setTimeout(() => {
				$(document).find('.progressbar__value').css('width', progressBarPercent + '%');
			}, 100)

			for (let i = 0; i < pages; i++){
				if (i <= modalIndex){
					$(document.querySelectorAll('.progressbar path')[i]).attr("fill", '#008cd4')
				} else{
					$(document.querySelectorAll('.progressbar path')[i]).attr("fill", '#e8e8e8')
				}
			}
		}
	}
}

const BOOLS = {
	'False': false,
	'True': true
}

function getBool(string){
	if (string in BOOLS){
		return BOOLS[string]
	}

	return false
}

$(document).ready(function () {
	// Применяем стили ко всем модальным окнам при загрузке страницы
	fixAllModals();
	
	document.querySelectorAll('button.radio').forEach(button => {
		button.addEventListener('click', function(){
			this.closest('.radio-buttons').querySelectorAll('button').forEach(button => {
				button.classList.remove("checked")
			})
			this.classList.add("checked")
		})
	})
	document.querySelectorAll('input, button.radio').forEach(element => {
		if (element.tagName === "INPUT"){
			element.addEventListener('input', function(){
				const required = checkRequiredCompleted($(element.closest('.modal')))
				element.closest('.modal').querySelector(".next-modal").disabled = !required;
				fillQuizData(element)
			})
		}
		if (element.tagName === "BUTTON"){
			element.addEventListener('click', function(){
				const required = checkRequiredCompleted($(element.closest('.modal')))
				element.closest('.modal').querySelector(".next-modal").disabled = !required;
				updateData([this.closest(".radio-container").querySelector("span").textContent], [{
					"name": $(this.closest(".radio-buttons")).attr("data-field"),
					"value": this.textContent,
				}])
			})
		}
	})
	
	// Определение iOS
	const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
	
	// Специальная обработка для iOS
	if (isIOS) {
		// Принудительно прокручивать контейнер при фокусе на поле ввода
		document.addEventListener('focusin', function(e) {
			if ((e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && 
			    document.activeElement === e.target) {
				// Нашли активное модальное окно
				const activeModal = document.querySelector('.modal.active');
				if (activeModal) {
					// Принудительно прокручиваем, чтобы элемент был виден
					setTimeout(function() {
						window.scrollTo(0, 0);
						e.target.scrollIntoView(true);
					}, 600); // Задержка, чтобы дождаться открытия клавиатуры
				}
			}
		}, true);
		
		// Обработка изменения ориентации
		window.addEventListener('orientationchange', function() {
			setTimeout(function() {
				window.scrollTo(0, 0);
				const activeModal = document.querySelector('.modal.active');
				if (activeModal) {
					// Найти текущее активное поле ввода
					const activeInput = activeModal.querySelector('input:focus, textarea:focus');
					if (activeInput) {
						activeInput.scrollIntoView(true);
					} else {
						activeModal.scrollIntoView(true);
					}
				}
			}, 300);
		});
		
		// Перехватываем открытие всех модальных окон
		const originalAddClass = $.fn.addClass;
		$.fn.addClass = function() {
			const result = originalAddClass.apply(this, arguments);
			if (arguments[0] && 
				typeof arguments[0] === 'string' && 
				arguments[0].indexOf('active') !== -1 && 
				this.hasClass('modal')) {
				// Если добавляем класс active к модальному окну
				setTimeout(() => {
					fixiOSModalPosition(this[0]);
				}, 10);
			}
			return result;
		};
	}
	
	// Handle viewport height changes (mobile keyboard)
	let viewportHeight = window.innerHeight;
	window.addEventListener('resize', function() {
		// Check if height changed significantly (keyboard opened/closed)
		if (Math.abs(window.innerHeight - viewportHeight) > 150) {
			// Update height
			viewportHeight = window.innerHeight;
			// Scroll to active modal if keyboard is open
			const activeModal = document.querySelector('.modal.active');
			if (activeModal) {
				// Scroll to the start for better visibility
				window.scrollTo(0, 0);
				activeModal.scrollIntoView({ behavior: 'smooth', block: 'start' });
				
				// Найти текущее активное поле ввода
				const activeInput = activeModal.querySelector('input:focus, textarea:focus');
				if (activeInput) {
					activeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
				}
			}
		}
	});
	
	// Handle focus on input fields to ensure modal stays in view
	document.addEventListener('focus', function(e) {
		if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
			// Small delay to let the keyboard open
			setTimeout(function() {
				// Scroll to top first to ensure we're at the beginning of the page
				window.scrollTo(0, 0);
				e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
			}, 300);
		}
	}, true);

	$('input:checkbox').on('change', function() {
		var $currentModal = $(this).closest('.modal')
		var checkedCount = $currentModal.find('input[type="checkbox"]').filter(':checked').length;
		if (checkedCount > 0) {
			showNextButton()
		}
		else{
			hideNextButton()
		}

		const maxOptionsCount = $($currentModal).attr("data-count")

		const input = this
		if (checkedCount > maxOptionsCount) {
			$currentModal.find('input[type="checkbox"]').filter(':checked').each((_, i) => {
				console.log(i, input)
				if (i != input){
					i.checked = false;
					return false;
				}
			})
		}
	});

	function showNextButton(){
		$('.active').find('.next-modal').css('display', 'flex')
	}
	function hideNextButton(){
		$('.active').find('.next-modal').css('display', 'none')
	}

	//mask
	$(".input-phone").mask("+7 (999) 999-99-99");

	$(".modal__close").click(function (e) {
		e.preventDefault();
		closeModal()
	});
	
	// Дополнительный обработчик для кнопки закрытия в окне шеринга
	$(document).on('click', '.btn-main.modal__close', function(e) {
		e.preventDefault();
		closeModal();
	});

$(".prev-modal:not(#modalOtherText .prev-modal)").click(function (e) {
	e.preventDefault();
	modalIndex--;
	console.log("prev-modal: modalIndex =", modalIndex);
	console.log("prev-modal: modalsHistory =", modalsHistory);
	
	// Проверка на корректность индекса
	if (modalIndex < 0) {
		modalIndex = 0;
		console.log("prev-modal: Исправлен отрицательный индекс на 0");
	}
	
	// Проверка на существование предыдущего модального окна
	if (!modalsHistory[modalIndex]) {
		console.error("prev-modal: Ошибка - предыдущее модальное окно не найдено в истории");
		// Устанавливаем первое модальное окно как запасной вариант
		modalIndex = 0;
		modalsHistory[0] = firstmodal;
		console.log("prev-modal: Установлено модальное окно по умолчанию:", modalsHistory[0]);
	}
	
	console.log("prev-modal: Возвращаемся к", modalsHistory[modalIndex]);

	var $currentTab = $(this).parents(".modal");
	$currentTab.removeClass("active").removeClass("zoom-in").addClass("zoom-out");
	
	// Открываем предыдущую модалку, сохраняя предыдущий выбор
	let prevModalId = modalsHistory[modalIndex];
	
	// Проверяем существование модального окна перед его открытием
	if (!document.getElementById(prevModalId)) {
		console.error("prev-modal: Ошибка - модальное окно с ID", prevModalId, "не найдено в DOM");
		// Если модальное окно не найдено, используем первое модальное окно
		prevModalId = firstmodal;
		modalIndex = 0;
		modalsHistory[0] = prevModalId;
		console.log("prev-modal: Установлено модальное окно по умолчанию:", prevModalId);
	}

	showModalAtTop(prevModalId);
	
	// Проверяем, успешно ли открылось модальное окно
	setTimeout(() => {
		if (!$("#" + prevModalId).hasClass("active")) {
			console.error("prev-modal: Модальное окно", prevModalId, "не открылось! Пробуем еще раз.");
			showModalAtTop(prevModalId);
		} else {
			console.log("prev-modal: Модальное окно", prevModalId, "успешно открыто");
		}
	}, 100);
	
	// Проверяем, есть ли в предыдущей модалке радиокнопки
	let $prevModal = $("#" + prevModalId);
	if ($prevModal.find('input[type="radio"]').length > 0) {
		console.log("prev-modal: В предыдущей модалке есть радиокнопки");
		
		// Проверяем, что только одна радиокнопка выбрана
		let checkedRadios = $prevModal.find('input[type="radio"]:checked');
		if (checkedRadios.length > 1) {
			console.log("prev-modal: Обнаружено несколько выбранных радиокнопок, оставляем только одну");
			// Если выбрано несколько радиокнопок, оставляем только первую выбранную
			checkedRadios.not(":first").prop("checked", false);
		}
	}

	updateProgressBar(forward=false);
});

function formFieldsToUpdate(form){
	var fieldsToUpdate = [];
	var valuesToUpdate = [];

	const textFields = form.find('input[type=text], input[type=number], textarea');
	textFields.each((_, textField) => {
		fieldsToUpdate.push(textField.name);
		valuesToUpdate.push(textField.value)
	})

	const type = form.attr('data-type');
	let inputs = form.find("input[type=checkbox], input[type=radio]");

	if (type === "checkbox" || type === "radio"){
		inputs.each((i, input) => {
			if (!input.classList.contains("input-another")){
				console.log(i, input.checked)
				fieldsToUpdate.push(form.attr("id") + i)
				valuesToUpdate.push(input.checked ? input.closest("label").querySelector("span").textContent : "")
			}
		});
	}
	const radioButtonsContainers = form.find(".radio-buttons");
	radioButtonsContainers.each((i, buttons) => {
		const button = buttons.querySelector(".checked");
		const value = button ? button.textContent : '';
		fieldsToUpdate.push($(buttons).attr("data-field"))
		valuesToUpdate.push(value)
	})

	return [fieldsToUpdate, valuesToUpdate]
}

$('.another-input').on('input', function (e) {
	e.preventDefault();
	$(this).parents('.modal').find(".modal__buttons").first().css("display", "flex");
	$(this).parents('.modal').find(".next-modal").first().css("display", "flex");
})
	$(".next-modal:not(#modalOtherText .next-modal):not(#modalrepeat .next-modal)").click(function (e) {
		e.preventDefault();
		
		// Очищаем дубликаты в истории перед обработкой
		cleanModalsHistory();
		
		modalIndex++;

		var $currentTab = $(this).parents(".modal");
		const newModalName = $($currentTab).attr('data-modal');
		setInstruction(newModalName)
		var $nextTab = document.getElementById(newModalName);

		// Добавляем отладочную информацию
		console.log('=== ОБРАБОТКА КНОПКИ ДАЛЕЕ ===');
		console.log('Текущий модальный ID:', $currentTab.attr('id'));
		console.log('Следующий модальный ID:', newModalName);
		console.log('modalIndex до добавления:', modalIndex);
		console.log('modalsHistory до добавления:', modalsHistory);
		console.log('modalIndex >= modalsHistory.length:', modalIndex >= modalsHistory.length);
		
		// Добавляем модальное окно в историю, если его там еще нет
		if (!modalsHistory.includes(newModalName)) {
			modalsHistory.push(newModalName);
			console.log('Добавлено в историю:', newModalName);
		} else {
			console.log('Уже есть в истории:', newModalName);
		}
		
		console.log('modalsHistory после добавления:', modalsHistory);

		var [fieldsToUpdate, valuesToUpdate] = formFieldsToUpdate($currentTab)
		console.log(fieldsToUpdate)
		console.log(valuesToUpdate)
		//sendAnswer(quiz, fieldsToUpdate, valuesToUpdate)

		// Проверяем, если это последний шаг опроса (нет следующего модального окна)
		if (!$nextTab && !$currentTab.hasClass('modal_success') && !$currentTab.hasClass('modal_form')) {
			// Завершение опроса - проверяем флаг перезаписи
			$currentTab.removeClass("active zoom-in").addClass("zoom-out");
			
			// Если это не перезапись данных, показываем окно успеха
			if (!window.isRewritingData) {
				// Используем новую функцию для последовательного показа модальных окон
				showSuccessThenShare();
			} else {
				// Это перезапись данных - сбрасываем флаг и не показываем окна успеха/шеринга
				console.log("Завершение перезаписи данных, не показываем окно успеха и шеринга");
				window.isRewritingData = false;
				// Закрываем все модальные окна
				closeModal();
			}
		} else if ($currentTab.find('input[type="radio"], input[type="checkbox"]').length > 0) {
			const isChecked = $currentTab.find('input[type="radio"]:checked, input[type="checkbox"]:checked').length > 0;
			const $another = $currentTab.find('.checkbox_another input[type="text"]');
			const anotherHasText = $another.length > 0 && $another.val().trim() !== "";

			if (isChecked || anotherHasText) {
				$currentTab.removeClass("active zoom-in").addClass("zoom-out");
				// Используем новую функцию для открытия модалки
				showModalAtTop($nextTab);
			}
		} else {
			$currentTab.removeClass("active zoom-in").addClass("zoom-out");
			// Используем новую функцию для открытия модалки
			showModalAtTop($nextTab);
		}

		if ($(".modal_success").hasClass("active")) {
			setTimeout(() => {
				$(".modal_success").removeClass("active").removeClass("flip-in").addClass("flip-out");
				
				// Проверяем флаг перезаписи перед показом окна шеринга
				if (!window.isRewritingData) {
					showModalAtTop($("#modal-share")[0]);
				} else {
					console.log("Не показываем окно шеринга (режим перезаписи)");
					// Закрываем все модальные окна
					closeModal();
				}
			}, 2000);
		}

		updateProgressBar();
});

	$('.modal').on('click', '.radio input[type="radio"]:not(.radio_another input)', function () {
		// Очищаем дубликаты в истории перед обработкой
		cleanModalsHistory();
		
		var $currentTab = $(this).parents('.modal');
		const newModalName = $(this).attr('data-modal');
		console.log(newModalName, 'newModalName')
		var $nextTab = document.getElementById(newModalName);
		
		// Получаем текст выбранной опции
		const optionText = $(this).next('span').text().trim();
		const currentModalId = $currentTab.attr('id');
		
		// Проверяем, выбрал ли пользователь опцию "Другой (Написать)"
		if ((currentModalId === "modalresidence" && optionText === "Другой (Написать)") ||
			(currentModalId === "modalprofession" && optionText === "Другая (Написать)") ||
			(currentModalId === "modalobject_region" && optionText === "Другой (Написать)") ||
			(currentModalId === "modalregion_professions" && optionText === "Другой (Написать)") ||
			(currentModalId === "modalskills" && optionText === "Другое (Написать)")) {
			
			console.log("Выбрана опция 'Другое (Написать)' в модальном окне", currentModalId);
			
			// Явно сбрасываем все остальные радиокнопки перед выбором этой
			$currentTab.find('input[type="radio"]').not(this).prop('checked', false);
			$(this).prop('checked', true);
			
			// Сохраняем ответ
			//sendAnswer(quiz, [$currentTab.attr('data-field')], [optionText]);
			
			// Сохраняем ID модального окна и поле для данных
			const fieldName = $(this).data('field') || $currentTab.attr('data-field');
			
			// Очищаем очередь модальных окон перед добавлением нового
			modalQueue = [];
			
			// Устанавливаем флаг для предотвращения автоматического перехода к следующему окну
			isOtherTextModalOpening = true;
			
			// Используем безопасную функцию для открытия модального окна ввода текста
			safeShowModal("modalOtherText", {
				fromModal: currentModalId,
				fieldName: fieldName
			});
			
			return false; // Предотвращаем дальнейшую обработку
		}
		
		// Явно сбрасываем все остальные радиокнопки перед выбором этой
		$currentTab.find('input[type="radio"]').not(this).prop('checked', false);
		$(this).prop('checked', true);
		
		// Проверяем, является ли это первым модальным окном при перезаписи данных
		if (window.isRewritingData && $currentTab.attr('id') === firstmodal) {
			console.log("Выбрана опция в modalinteres при перезаписи данных");
			
			// Сохраняем выбор пользователя
			//sendAnswer(quiz, [$currentTab.attr('data-field')], [$(this).attr('data-value')]);
			
			// Проверяем флаг предотвращения автоматического закрытия
			if (window.preventAutoCloseModalInteres) {
				console.log("Предотвращаем автоматическое закрытие modalinteres (флаг preventAutoCloseModalInteres активен)");
				
				// Добавляем увеличенную задержку перед переходом к следующему модальному окну
				setTimeout(() => {
					console.log("Переходим к следующему модальному окну после выбора опции (с увеличенной задержкой)");
					modalIndex++;
					
					// Добавляем в историю, если нужно
					if (modalIndex >= modalsHistory.length) {
						modalsHistory.push(newModalName);
					}
					
					// Закрываем текущее модальное окно
					$currentTab.removeClass("active").removeClass("zoom-in").addClass("zoom-out");
					
					// Открываем следующее модальное окно
					showModalAtTop($nextTab);
					
					// Обновляем прогресс-бар
					updateProgressBar();
				}, 1500);
				
				return; // Прерываем выполнение функции
			}
			
			// Добавляем задержку перед переходом к следующему модальному окну
			setTimeout(() => {
				console.log("Переходим к следующему модальному окну после выбора опции");
				modalIndex++;
				
				// Добавляем в историю, если нужно
				if (modalIndex >= modalsHistory.length) {
					modalsHistory.push(newModalName);
				}
				
				// Закрываем текущее модальное окно
				$currentTab.removeClass("active").removeClass("zoom-in").addClass("zoom-out");
				
				// Открываем следующее модальное окно
				showModalAtTop($nextTab);
				
				// Обновляем прогресс-бар
				updateProgressBar();
			}, 500);
			
			return; // Прерываем выполнение функции
		}
		
		// Стандартная обработка для всех остальных случаев
		modalIndex++;

		//sendAnswer(quiz, [$currentTab.attr('data-field')], [$(this).attr('data-value')]);

		// Проверяем, если это последний шаг опроса (нет следующего модального окна)
		if (!$nextTab && !$(this).hasClass('modal_success') && !$(this).hasClass('modal_form')) {
			// Завершение опроса - проверяем флаг перезаписи
			$currentTab.removeClass("active zoom-in").addClass("zoom-out");
			
			// Если это не перезапись данных, показываем окно успеха
			if (!window.isRewritingData) {
				// Используем новую функцию для последовательного показа модальных окон
				showSuccessThenShare();
			} else {
				// Это перезапись данных - сбрасываем флаг и не показываем окна успеха/шеринга
				console.log("Завершение перезаписи данных, не показываем окно успеха и шеринга - радиокнопка");
				window.isRewritingData = false;
				// Закрываем все модальные окна
				closeModal();
			}
		} else if ($nextTab) {
			if (modalIndex >= modalsHistory.length){
				modalsHistory.push(newModalName);
			}
			$currentTab.removeClass("active").removeClass("zoom-in").addClass("zoom-out");
			
			// Используем новую функцию открытия модалки
			showModalAtTop($nextTab);
		}
		console.log('modalIndex после увеличения:', modalIndex);
		console.log('modalsHistory после добавления:', modalsHistory);

		if ($(".modal_success").hasClass("active")) {
			setTimeout(() => {
				$(".modal_success").removeClass("active").removeClass("flip-in").addClass("flip-out");
				
				// Проверяем флаг перезаписи перед показом окна шеринга
				if (!window.isRewritingData) {
					showModalAtTop($("#modal-share")[0]);
				}
			}, 1400);
		}

		updateProgressBar();
	});

	$('.modal').each(function () {
		if ($(this).find('input[type="checkbox"]').length > 0) {
			$(this).addClass("no-filled");
		}
	});

	$('.modal').on('change input', '.checkbox input[type="checkbox"], .checkbox input[type="text"]', function () {
		var $currentTab = $(this).closest('.modal');
		var hasChecked = $currentTab.find('.checkbox input[type="checkbox"]:checked').length > 0;
		var hasText = false;

		$currentTab.find('.checkbox input[type="text"]').each(function () {
			if ($(this).val().trim() !== '') {
				hasText = true;
				return false;
			}
		});

		if (hasChecked || hasText) {
			$currentTab.removeClass("no-filled").addClass('filled');
		} else {
			$currentTab.removeClass('filled').addClass("no-filled");
		}
	});

	$('.radio_cooperation').click(function (e) {
		var $currentTab = $(this).parents('.modal');

		$currentTab.removeClass("active").removeClass("zoom-in").addClass("zoom-out");
		showModalAtTop("modal-cooperation");

		updateProgressBar();
	});

	// Отключаем обработчик для checkbox_another, чтобы опция "Другое" не вызывала запрос на ввод текста
	/*
	$('.checkbox__click').click(function (e) {
		$(this).parents('.checkbox_another').toggleClass("active");
	});
	*/

	//name
	  $('.input-name').on('input', function() {
		const name = $(this).val().trim();
		$('.title-share span').text(name !== '' ? name : 'Имя');
	}); 

	function checkAspectRatio() {
		const width = window.innerWidth;
		const height = window.innerHeight;
		const ratio =  height / width;

		const body = document.body;

		if (ratio >= 2) {
			body.classList.add('hight-ratio');
		} else {
			body.classList.remove('hight-ratio');
		}
	}

	// Выполнить при загрузке
	checkAspectRatio();

	// И при изменении размера окна
	window.addEventListener('resize', checkAspectRatio);
});

// Функция для очистки дубликатов в modalsHistory
function cleanModalsHistory() {
	const uniqueHistory = [];
	for (let i = 0; i < modalsHistory.length; i++) {
		const modalId = modalsHistory[i];
		if (!uniqueHistory.includes(modalId)) {
			uniqueHistory.push(modalId);
		} else {
			console.log('Удален дубликат из истории:', modalId);
		}
	}
	modalsHistory = uniqueHistory;
	console.log('Очищенная история:', modalsHistory);
}

// Функция для сброса истории модальных окон при повторном прохождении квиза
function resetModalsHistory() {
    // Сбрасываем историю до начального состояния
    modalsHistory = [firstmodal];
    modalIndex = 0;
    console.log("resetModalsHistory: История модальных окон сброшена:", modalsHistory);
    
    // Сбрасываем все радиокнопки и чекбоксы
    $('.modal').find('input[type="radio"], input[type="checkbox"]').prop('checked', false);
    
    // Очищаем все текстовые поля
    $('.modal').find('input[type="text"], input[type="number"], textarea').val('');
    
    // Сбрасываем прогресс-бар
    progressBarPercent = 0;
    updateProgressBar();
}

// Функция для обнаружения открытия клавиатуры и центрирования модального окна
function detectKeyboardAndCenterModal() {
    // Начальная высота окна при загрузке страницы
    let initialWindowHeight = window.innerHeight;
    
    // Функция для проверки изменения высоты окна (открытие клавиатуры)
    function checkKeyboard() {
        // Если высота окна значительно уменьшилась (открылась клавиатура)
        if (window.innerHeight < initialWindowHeight * 0.8) {
            document.body.classList.add('keyboard-open');
            
            // Находим активное модальное окно
            const activeModal = document.querySelector('.modal.active');
            if (activeModal) {
                // Центрируем модальное окно
                centerActiveModal();
                
                // Прокручиваем к активному полю ввода
                const activeInput = document.activeElement;
                if (activeInput && (activeInput.tagName === 'INPUT' || activeInput.tagName === 'TEXTAREA')) {
                    setTimeout(() => {
                        window.scrollTo(0, 0);
                        activeInput.scrollIntoView({block: 'center'});
                    }, 300);
                }
            }
        } else {
            document.body.classList.remove('keyboard-open');
            initialWindowHeight = window.innerHeight; // Обновляем начальную высоту
        }
    }
    
    // Функция для центрирования активного модального окна
    function centerActiveModal() {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            const modalContent = activeModal.querySelector('.modal__content');
            if (modalContent) {
                // Принудительно центрируем содержимое
                modalContent.style.margin = 'auto';
                modalContent.style.position = 'relative';
                modalContent.style.top = '0';
                modalContent.style.transform = 'none';
                
                // Принудительно прокручиваем окно вверх
                window.scrollTo(0, 0);
            }
        }
    }
    
    // Слушаем события изменения размера окна
    window.addEventListener('resize', checkKeyboard);
    
    // Обработка фокуса на полях ввода
    document.addEventListener('focusin', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            // Небольшая задержка для открытия клавиатуры
            setTimeout(() => {
                checkKeyboard();
                // Дополнительная прокрутка к активному элементу
                window.scrollTo(0, 0);
                e.target.scrollIntoView({block: 'center'});
            }, 300);
        }
    });
    
    // Обработка потери фокуса
    document.addEventListener('focusout', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            // Небольшая задержка для закрытия клавиатуры
            setTimeout(checkKeyboard, 300);
        }
    });
    
    // Обработка ориентации устройства
    window.addEventListener('orientationchange', function() {
        setTimeout(() => {
            initialWindowHeight = window.innerHeight;
            checkKeyboard();
        }, 300);
    });
}

// Вызываем функцию при загрузке страницы
document.addEventListener('DOMContentLoaded', detectKeyboardAndCenterModal);

// Функция для центрирования модальных окон форм
function centerContactModal() {
    // Находим модальное окно с формой контакта
    const modalElements = [
        document.querySelector(".modal_form.modal__callback"),
        document.querySelector("#modal-cooperation") // Добавляем ID модального окна, которое показал пользователь
    ];
    
    modalElements.forEach(modalElement => {
        if (modalElement) {
            // Добавляем специальный класс для центрирования
            modalElement.classList.add('modal-centered');
            
            // Удаляем встроенные стили, которые могут мешать центрированию
            const modalContent = modalElement.querySelector(".modal__content");
            if (modalContent && modalContent.style) {
                // Очистим инлайн-стили, которые мешают центрированию
                if (modalContent.hasAttribute("style")) {
                    // Удаляем только стили, препятствующие центрированию
                    modalContent.style.removeProperty('top');
                    modalContent.style.removeProperty('transform');
                    modalContent.style.removeProperty('margin-top');
                }
            }
        }
    });
}

// Вызываем функцию центрирования после загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    centerContactModal();
    
    // Также вызываем при каждом открытии модального окна
    const modalElements = document.querySelectorAll('.modal');
    modalElements.forEach(modal => {
        modal.addEventListener('click', function(event) {
            // Если клик по close или overlay
            if (event.target.classList.contains('modal__close') || 
                event.target.classList.contains('modal-overlay')) {
                return;
            }
            // Повторно центрируем окно
            setTimeout(centerContactModal, 100);
        });
    });
});

// Функция для отображения окна успеха, а затем окна шеринга
function showSuccessThenShare() {
    console.log("showSuccessThenShare: Запуск последовательного показа модальных окон");
    
    // Находим модальное окно успеха
    const successModal = document.querySelector("#submit-quiz");
    if (!successModal) {
        console.error("showSuccessThenShare: Не найдено модальное окно успеха");
        return;
    }
    
    // Добавляем ID, если его нет
    if (!successModal.id) {
        successModal.id = "modal-success";
        console.log("showSuccessThenShare: Добавлен ID к модальному окну успеха:", successModal.id);
    }
    
	initSubmitForm()
    // Сначала закрываем все активные модальные окна
    $(".modal.active").removeClass("active").removeClass("zoom-in").addClass("zoom-out");
    
    // Показываем окно успеха
    console.log("showSuccessThenShare: Показываем окно успеха");
    $(successModal).addClass("active").removeClass("zoom-out");
    $("body").addClass("body_modal");
}

// Добавляем обработчик для кнопки закрытия модального окна успеха
$(document).on('click', '.modal_success .modal__close', function(e) {
    e.preventDefault();
    
    // Находим модальное окно шеринга
    const shareModal = document.getElementById("modal-share");
    if (shareModal) {
        console.log("Кнопка закрытия в окне успеха: показываем окно шеринга");
        
        // Закрываем текущее модальное окно успеха
        $(this).closest('.modal').removeClass("active").removeClass("zoom-in").addClass("zoom-out");
        
        // Показываем окно шеринга
        setTimeout(() => {
            $(shareModal).addClass("active").addClass("zoom-in").removeClass("zoom-out");
        }, 500);
    } else {
        // Если окно шеринга не найдено, просто закрываем текущее окно
        closeModal();
    }
});

function checkRequiredCompleted(form){
	const requiredElements = form.find('[data-required]');

	let complete = true
	requiredElements.each((i, element) => {
		if (element.tagName === "INPUT"){
			if (!element.value && $(element).attr('data-required') == "True"){
				complete = false;
				return false;
			}
		}
		if (element.classList.contains("radio-buttons")){
			if ($(element).attr('data-required') == 'True'){
				const button = $(element).find('.checked').first();
				if (!button){
					complete = false;
					return false
				}
			}
		}
	});

	return complete
}