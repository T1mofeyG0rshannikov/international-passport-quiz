from typing import List
from instruction.dto import InstructionFieldDTO, InstructionPageDTO
from instruction.models import Instruction
from application.usecases.get_answers.get_question_answer import GetQuestionAnswer, get_quiz_answer


class InstructionBuilder:
    def __init__(self, get_answer_usecase: GetQuestionAnswer) -> None:
        self.getanswer = get_answer_usecase

    def __call__(self, quiz_result_id: int) -> List[InstructionPageDTO]:
        instructions = Instruction.objects.filter(questionnaire__quizes__results__id=quiz_result_id)

        pages_tree = self.get_pages_tree(instructions)

        return [
            self.build_page(
                instruction,
                quiz_result_id,
                max_steps=self._get_page_step(instruction, pages_tree)
            ) for instruction in instructions
        ]

    def build_page(
        self,
        instruction: Instruction,
        quiz_result_id: int,
        max_steps: int
    ) -> InstructionPageDTO:
        fields = []
        for field in instruction.static_fields.all():
            fields.append(
                InstructionFieldDTO(
                    type=field.type,
                    title=field.title,
                    value=field.value if field.value else "-"
                )
            )

        for field in instruction.fields.all():
            answer = self.getanswer(quiz_result_id=quiz_result_id, question=field.question)
            print(field.question, answer)
            fields.append(
                InstructionFieldDTO(
                    title=field.question.title,
                    type=field.question.type,
                    value=answer.value if answer.value else "-"
                )
            )

        return InstructionPageDTO(
            id=instruction.id,
            name=instruction.name,
            title=instruction.title,
            description=instruction.description,
            image=instruction.image.url if instruction.image else None,
            fields=fields,
            max_steps=max_steps,
            next=instruction.next.name if instruction.next else None
        )
    
    def _get_page_step(self, start: InstructionPageDTO, pages_graph: dict[str, InstructionPageDTO]) -> int:
        if start.name not in pages_graph:
            return 1

        ns = [n for n in set(pages_graph[start.name])]

        if not ns:
            return 1

        return max(self._get_page_step(n, pages_graph) for n in ns) + 1

    def get_pages_tree(self, pages) -> dict[str, InstructionPageDTO]:
        tree = dict()
        for page in pages:
            n = []
            if page.next:
                n.append(page.next)

            tree[page.name] = n

        return tree


def get_instruction_builder(
    get_answer_usecase: GetQuestionAnswer = get_quiz_answer()
) -> InstructionBuilder:
    return InstructionBuilder(get_answer_usecase)