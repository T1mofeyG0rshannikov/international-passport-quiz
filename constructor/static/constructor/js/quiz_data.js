const quizData = new Map()

function updateData(fields, values){
	for (let i = 0; i < fields.length; i++){
		quizData.set(fields[i], values[i])
	}
}

function fillQuizData(element){
    console.log(element)
    let title = '';
    if (element.placeholder.length > 0){
        title = element.placeholder
    } else{
        title = element.closest(".modal__content").querySelector(".modal__title").textContent
    }

    const multiple = getBool($(element).attr("data-multiple"))
    console.log(multiple)
    if (element.hasAttribute('data-multiple')){
        if (multiple){ //только для json пока
            console.log("multiple")
            let map = quizData.get(title)
            if (!map){
                map = new Map()
            }
            const fields = element.closest(".json").querySelectorAll("input")
            const fieldValues = []
            for (const field of fields){
                fieldValues.push({
                    "name": field.name,
                    "value": field.value,
                })
            }
            map.set(element.name.slice(-1), fieldValues)

            updateData([title], [map])
        } else {
            console.log("not multiple")

            const fields = element.closest(".json").querySelectorAll("input")
            const fieldValues = []
            for (const field of fields){
                fieldValues.push({
                    "name": field.name,
                    "value": field.value,
                })
            }

            updateData([title], [fieldValues])
        }
    } else {
        updateData([title], [{
            "name": element.name,
            "value": element.value,
        }])
    }
}

function initDataFields(form){
	form.querySelectorAll('input, button.radio').forEach(element => {
		if (element.tagName === "INPUT"){
			let title = '';
			if (element.placeholder.length > 0){
				title = element.placeholder
			} else{
				title = element.closest(".modal__content").querySelector(".modal__title").textContent
			}
            if (element.hasAttribute('data-multiple')){
                const multiple = getBool($(element).attr("data-multiple"))
                if (multiple){ //только для json пока
                    let map = quizData.get(title)
                    if (!map){
                        map = new Map()
                    }
                    const fields = element.closest(".json").querySelectorAll("input")
                    const fieldValues = []
                    for (const field of fields){
                        fieldValues.push({
                            "name": field.name,
                            "value": field.value,
                        })
                    }
                    map.set(element.name.slice(-1), fieldValues)

                    if (!quizData.has(title)){
                        updateData([title], [map])
                    }
                } else {
                    const fields = element.closest(".json").querySelectorAll("input")
                    const fieldValues = []
                    for (const field of fields){
                        fieldValues.push({
                            "name": field.name,
                            "value": field.value,
                        })
                    }
                    
                    if (!quizData.has(title)){
                        updateData([title], [fieldValues])
                    }
                }
			} else{
				if (!quizData.has(title)){
					updateData([title], [{
						"name": element.name,
						"value": element.value,
					}])
				}
			}
		}
		if (element.tagName === "BUTTON"){
			const title = element.closest(".radio-container").querySelector("span").textContent
			if (!quizData.has(title)){
				const checkedButton = element.closest(".radio-buttons").querySelector(".checked")
				let value = ""
				if (checkedButton){
					value = checkedButton.textContent
				}
				updateData([title], [{
					"name": $(element.closest(".radio-buttons")).attr("data-field"),
					"value": value,
				}])
			}
		}
	})
}