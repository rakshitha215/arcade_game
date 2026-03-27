from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.contrib.auth import authenticate
from .models import Score
from .serializers import ScoreSerializer


@api_view(['POST'])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if not username or not password:
        return Response({"error": "Missing fields"}, status=400)

    user = authenticate(username=username, password=password)

    if user:
        return Response({"status": "success"})
    else:
        return Response({"status": "fail"}, status=400)

# ✅ SAVE SCORE
@api_view(["POST"])
def save_score(request):
    serializer = ScoreSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"status": "success"})
    return Response(serializer.errors, status=400)


# ✅ GET LEADERBOARD
@api_view(["GET"])
def leaderboard(request, game):
    scores = Score.objects.filter(game=game).order_by("-score")[:10]
    serializer = ScoreSerializer(scores, many=True)
    return Response(serializer.data)