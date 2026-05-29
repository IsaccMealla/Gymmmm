from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.permissions import BasePermission
from .models import Usuario
from .serializers import CustomTokenObtainPairSerializer, UsuarioCRUDSerializer

class EsAdministrador(BasePermission):
    """
    Permiso personalizado que restringe el acceso únicamente a usuarios administradores.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.rol == Usuario.ADMIN


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Controlador JWT personalizado que utiliza el CustomTokenObtainPairSerializer.
    """
    serializer_class = CustomTokenObtainPairSerializer


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para operaciones CRUD de Miembros (Usuarios) en el Gimnasio.
    Solo accesible para Administradores.
    """
    queryset = Usuario.objects.all().order_by('-date_joined')
    serializer_class = UsuarioCRUDSerializer
    permission_classes = [EsAdministrador]

    def destroy(self, request, *args, **kwargs):
        """
        Sobrescribe eliminar para evitar que el administrador elimine su propia cuenta.
        """
        instance = self.get_object()
        if instance == request.user:
            return Response(
                {"detail": "No puedes eliminar tu propio usuario administrador."},
                status=status.HTTP_400_BAD_REQUEST
            )
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)


# =====================================================================
# DECORADOR DE CONTROL DE ACCESO (Torniquetes Físicos / API Checkins)
# =====================================================================

from functools import wraps
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

def verificar_acceso_activo_torniquete(view_func):
    """
    Decorador DRF que valida el vencimiento de membresía del socio en tiempo real.
    Si expiration_date < timezone.now(), muta automáticamente el estado del usuario 
    a 'INACTIVO', bloquea el acceso de inmediato física y lógicamente, y responde 403 Forbidden.
    """
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        usuario = request.user
        if not usuario.is_authenticated:
            return Response(
                {"detail": "Credenciales inválidas o token expirado."}, 
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Solo aplicamos restricción estricta de torniquete a socios (CLIENT)
        if usuario.rol == Usuario.CLIENT:
            # Comprobación de vigencia del plan
            if usuario.vencimiento_membresia:
                hoy = timezone.now().date()
                if usuario.vencimiento_membresia < hoy or usuario.estado == Usuario.INACTIVO:
                    # Mutación automática de estado en la base de datos real
                    if usuario.estado != Usuario.INACTIVO:
                        usuario.estado = Usuario.INACTIVO
                        usuario.save(update_fields=['estado'])
                        
                    # Bloqueo del torniquete lanzando excepcion 403
                    raise PermissionDenied(
                        "Acceso Denegado: Su membresía deportiva ha vencido. "
                        "Por favor renueve su plan en la sección 'Mi Suscripción' o en recepción."
                    )
            else:
                # Si no tiene fecha de vencimiento configurada se de-autoriza de forma preventiva
                usuario.estado = Usuario.INACTIVO
                usuario.save(update_fields=['estado'])
                raise PermissionDenied("Acceso Denegado: No cuenta con un plan de membresía habilitado.")

        return view_func(request, *args, **kwargs)
    return _wrapped_view


# =====================================================================
# TAREAS PROGRAMADAS DIARIAS (Celery / Django Crontab)
# =====================================================================

import logging
logger = logging.getLogger(__name__)

def tarea_diaria_control_membresias():
    """
    Función de servicio diseñada para ser invocada diariamente por Celery o crontab (Cron).
    Recorre todos los socios activos de la base de datos, marca inactivos a los que 
    hayan superado su fecha de vencimiento, y audita las denegaciones de acceso preventivas.
    Returns:
        dict: Resumen estadístico del barrido ejecutado.
    """
    hoy = timezone.now().date()
    # Recuperamos todos los socios que se encuentran actualmente 'activos'
    socios_activos = Usuario.objects.filter(rol=Usuario.CLIENT, estado=Usuario.ACTIVO)
    
    contador_expirados = 0
    resumen_bloqueos = []

    for socio in socios_activos:
        # Si la membresía venció antes de hoy, ejecutamos suspensión preventiva
        if socio.vencimiento_membresia and socio.vencimiento_membresia < hoy:
            socio.estado = Usuario.INACTIVO
            socio.save(update_fields=['estado'])
            
            contador_expirados += 1
            resumen_bloqueos.append({
                "usuario_id": socio.id,
                "username": socio.username,
                "vencido_el": socio.vencimiento_membresia.isoformat()
            })
            
            logger.info(
                f"[CRON/CELERY_ALERT] Bloqueo preventivo de torniquete automático ejecutado "
                f"para socio: {socio.username}. Membresía expiró el {socio.vencimiento_membresia}."
            )

    return {
        "ejecutado_en": timezone.now().isoformat(),
        "total_analizados": socios_activos.count() + contador_expirados,
        "total_vencimientos_detectados": contador_expirados,
        "bloqueos_efectuados": resumen_bloqueos
    }

