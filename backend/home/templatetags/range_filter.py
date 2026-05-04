from django import template

register = template.Library()

@register.filter
def range_filter(value):
    try:
        return range(int(value))
    except (ValueError, TypeError):
        return range(0)

@register.filter
def range_filter_start(value, start = 0):
    try:
        return range(start, int(value) + 1)
    except (ValueError, TypeError):
        return range(0)
