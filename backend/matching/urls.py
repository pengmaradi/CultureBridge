from django.urls import path
from .views import MatchListView, PairListView, AcceptMatchView

urlpatterns = [
    path("candidates/", MatchListView.as_view(), name="match-candidates"),
    path("pairs/", PairListView.as_view(), name="pair-list"),
    path("accept/", AcceptMatchView.as_view(), name="accept-match"),
]
