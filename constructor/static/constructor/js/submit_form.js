function closeSubmitForm(event){
    event.preventDefault()
    closeModal()
    const fields = []
    const values = []

    quizData.forEach((field, title) => {
        if (Object.prototype.toString.call(field) == '[object Map]'){ //только json пока
            field.forEach((value, _) => {
                value.forEach(e => {
                    fields.push(e.name)
                    values.push(e.value)
                })
            })
        } else if (Object.prototype.toString.call(field) == '[object Array]'){ //только json пока
            field.forEach(e => {
                fields.push(e.name)
                values.push(e.value)
            })
        } else{
            fields.push(field.name)
            values.push(field.value)
        }
    });
    console.log(fields)
    console.log(values)
    sendAnswer(quiz, fields, values)
    isModalOperationInProgress=false;
    safeShowModal("modal-success", {}, false)
}

function isEmptyArrayField(value){
    for (let field of value){
        if (field.value){
            return false
        }
    }

    return true;
}

function isEmptyJsonField(field){
    let empty = true
    field.forEach((value, _) => {
        if (!isEmptyArrayField(value)){
            empty = false
        }
    })

    return empty
}

function initSubmitForm(){
    document.querySelector(".progressbar__wrapper").style.display = "none";
    let formHTML = ``
    quizData.forEach((field, title) => {
        console.log(title, field, "MAIN");
        console.log(Object.prototype.toString.call(field))
        if (Object.prototype.toString.call(field) == '[object Map]'){ //только json пока
            let fieldHTML = `<p>${title}</p>`
            let jsonHTML = ''
            let empty = isEmptyJsonField(field)
            if (empty){
                fieldHTML += `<input value="-" disabled  />`
            } else{
                field.forEach((value, _) => {
                    console.log(value)
                    let empty = isEmptyArrayField(value)
                    console.log(empty)
                    if (!empty){
                        jsonHTML += `<div style="display: flex;">`
                        value.forEach(e => {
                            console.log(e)
                            jsonHTML += `
                            <input style="width: 115px; margin-right: 15px;" value="${e.value ? e.value : '-'}" disabled  />
                            `
                        })
                        jsonHTML += `</div>`
                    }
                })
                fieldHTML += jsonHTML + '</div>'
            }

            formHTML += fieldHTML
        } else if (Object.prototype.toString.call(field) == '[object Array]'){ //только json пока
            let fieldHTML = `<p>${title}</p>`
            const value = field;
            let jsonHTML = ``;
            let empty = isEmptyArrayField(value)
            console.log(value)
            console.log(empty)
            if (empty){
                jsonHTML += `<input value="-" disabled  />`
            } else{
                jsonHTML += `<div style="display: flex;">`
                value.forEach(e => {
                    console.log(e)
                    jsonHTML += `
                    <input style="width: 115px; margin-right: 15px;" value="${e.value ? e.value : '-'}" disabled  />
                    `
                })
                jsonHTML += `</div>`
            }

            fieldHTML += jsonHTML

            formHTML += fieldHTML
        } else{
            formHTML += `
                <div class="field">
                    <p>${title}</p>
                    <input value="${field.value ? field.value : '-'}" disabled />
                </div>
            `
        }
    });

    document.querySelector("#submit-quiz .fields").innerHTML = formHTML;
}

function startEditQuiz(event){
    event.preventDefault()
    progressBarPercent = 0;
    modalIndex = 0;
    setTimeout(() => {
        document.querySelector(".progressbar__wrapper").style.display = "flex"
    }, 500)
    safeShowModal(firstmodal)
}