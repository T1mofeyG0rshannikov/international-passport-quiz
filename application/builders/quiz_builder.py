from typing import List
from constructor.mappers.page import orm_to_page
from entities.quiz import PageI
from questionnaire.dao import QuizDAO
from application.services.page_graph_service import PagesGraphService


class QuizBuilder:
    def __init__(
        self,
        dao: QuizDAO,
        page_graph_service: PagesGraphService
    ) -> None:
        self.dao = dao
        self.page_graph_service = page_graph_service

    def get_pages(self, questionnaire_id: int) -> List[PageI]:
        pages = self.dao.get_q_pages(questionnaire_id)
        pages_tree = self.page_graph_service.get_pages_tree(pages)

        return [
            orm_to_page(
                page,
                questions=self.dao.get_quiz_questions(page.id),
                max_steps=self.page_graph_service.get_page_step(page, pages_tree)
            ) for page in pages
        ]


def get_quiz_builder(
    dao: QuizDAO = QuizDAO(),
    page_graph_service: PagesGraphService = PagesGraphService()
) -> QuizBuilder:
    return QuizBuilder(dao, page_graph_service)