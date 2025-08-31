from constructor.models import Questionnaire


def get_q_from_request(request):
    questionnaire = request.GET.get("qu")
    if questionnaire is None:
        q = Questionnaire.objects.first()
        if q is None:
            return None
        return q.id
    return questionnaire
