from rest_framework import serializers

from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    title = serializers.CharField(max_length=200)

    class Meta:
        model = Task
        fields = ['id', 'title', 'completed', 'created_at']
        read_only_fields= ['id', 'created_at']
    
    def validate_title(self,value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title cannot be empty.")
        return value