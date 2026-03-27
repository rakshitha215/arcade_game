from django.db import models

class Score(models.Model):
    username = models.CharField(max_length=100)
    game = models.CharField(max_length=50)  # balloon / catch / tictactoe
    score = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.username} - {self.game} - {self.score}"

    class Meta:
        app_label = 'users'   # ✅ fallback fix
# Create your models here.

