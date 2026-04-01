from django.shortcuts import render, get_object_or_404

from .models.pages import Page
from .models.blocks import ContentBlock
from .services.blocks import render_blocks
from django.http import Http404


def cms_router(request, path=""):
    slug = path.strip("/") or "home"

    page = Page.objects.filter(slug=slug).first()

    if not page:
        # raise Http404('lorem ipsum')
        return render(request, "pages/404.html", status=404)

    blocks_html = render_blocks(page.blocks, request)

    # print("debug:", page.blocks)

    return render(
        request,
        f"{page.template}",
        {
            "page": page,
            "blocks_html": blocks_html,
        },
    )
