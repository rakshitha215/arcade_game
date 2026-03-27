from django.urls import path
from .views import login_view
from .views import save_score, leaderboard

urlpatterns = [
    path("login/", login_view),
    path("score/", save_score),
    path("leaderboard/<str:game>/", leaderboard),
    
]