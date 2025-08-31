from entities.quiz import PageI


class PagesGraphService:
    def get_pages_tree(self, pages: list[PageI]) -> dict[str, list[str]]:
        """
        Получает граф страниц для заданного опросника.

        Args:
            questionnaire_id: ID опросника.

        Returns:
            dict[str, PageI]: Словарь, где ключ - название страницы (str), значение - объект PageI.
        """
        tree = dict()
        for page in pages:
            n = []
            if page.next:
                n.append(page.next.name)

            tree[page.name] = n

        return tree

    def get_page_step(self, start: PageI, pages_graph: dict[str, list[str]]) -> int:
        """
        Рекурсивно вычисляет "шаг" страницы в графе страниц.

        Шаг вопроса - это максимальное количество шагов до конца квиза, начиная с данного вопроса.

        Args:
            start: Начальный вопрос (PageI).
            pages_graph: Граф вопросов, где ключ - название вопроса (str), значение - список следующих вопросов (PageI).

        Returns:
            int: Шаг вопроса.
        """
        if start not in pages_graph:
            return 1

        ns = [n for n in set(pages_graph[start])]

        if not ns:
            return 1

        return max(self.get_page_step(n, pages_graph) for n in ns) + 1

    def has_cycle(self, graph):
        visited = set()
        rec_stack = set()

        def dfs(v):
            print(v, "V")
            if v in rec_stack:
                return True
            if v in visited:
                return False

            visited.add(v)
            rec_stack.add(v)

            for neighbor in graph[v]:
                if dfs(neighbor):
                    return True

            rec_stack.remove(v)
            return False

        for node in graph:
            if node not in visited:
                if dfs(node):
                    return True

        return False
