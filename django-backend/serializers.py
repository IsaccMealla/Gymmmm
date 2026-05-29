from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from .models import Usuario, Rutina, Ejercicio

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Añadir claims personalizados al payload del token JWT
        token['username'] = user.username
        token['nombre'] = user.get_full_name() or user.username
        token['rol'] = user.rol
        token['estado'] = user.estado
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        
        # Validar si el usuario está inactivo en el sistema
        if self.user.estado == Usuario.INACTIVO:
            raise serializers.ValidationError({
                "detail": "Esta cuenta se encuentra inactiva. Contacte al administrador del gimnasio."
            })
            
        # Añadir información del perfil del usuario a la respuesta JSON del login directo
        data['rol'] = self.user.rol
        data['nombre'] = self.user.get_full_name() or self.user.username
        data['email'] = self.user.email
        data['estado'] = self.user.estado
        return data


class UsuarioCRUDSerializer(serializers.ModelSerializer):
    """
    Serializer completo para el CRUD de Miembros (crear, listar, editar, eliminar)
    destinado a los administradores del gimnasio Body Solid.
    """
    class Meta:
        model = Usuario
        fields = [
            'id', 
            'username', 
            'email', 
            'first_name', 
            'last_name', 
            'rol', 
            'estado', 
            'telefono', 
            'fecha_nacimiento',
            'plan_asignado',
            'vencimiento_membresia'
        ]
        extra_kwargs = {
            'password': {'write_only': True, 'required': False}
        }

    def create(self, validated_data):
        # Manejo especial de la contraseña al registrar un nuevo miembro
        password = validated_data.pop('password', 'BodySolid123*')
        usuario = Usuario.objects.create_user(**validated_data)
        usuario.set_password(password)
        usuario.save()
        return usuario

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        if password:
            instance.set_password(password)
        return super().update(instance, validated_data)


class EjercicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ejercicio
        fields = [
            'id', 
            'dia_semana', 
            'nombre_ejercicio', 
            'grupo_muscular', 
            'series', 
            'repeticiones', 
            'rpe_intensidad', 
            'peso_sugerido', 
            'notas'
        ]


class RutinaSerializer(serializers.ModelSerializer):
    ejercicios = EjercicioSerializer(many=True, read_only=True)

    class Meta:
        model = Rutina
        fields = [
            'id', 
            'cliente', 
            'creada_por', 
            'fecha_creacion', 
            'nombre', 
            'activo', 
            'ejercicios'
        ]

