async function getData(response){
    let data = null
    try{
        data = await response.json();
    }
    catch {

    }

    return {
      status: response.status,
      data: data,
    };
}

const APIURL = '';

async function answerAPI(quiz, q, field, value){
	const response = await fetch(`${APIURL}/answer`, {
		method: "POST",
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: `quiz=${quiz}&q_id=${q}&field=${field.join(';')}&value=${value.join(';')}`
	})

	return getData(response)
}
