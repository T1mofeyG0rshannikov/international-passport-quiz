from django import template

register = template.Library()

@register.filter(name='lookup')
def lookup(value, arg):
    """
    Возвращает значение из словаря по ключу.
    Использование:  {{ dictionary|lookup:key }}
    """
    try:
        return value[arg]
    except (KeyError, TypeError):
        return ''  # Или верните какое-то значение по умолчанию