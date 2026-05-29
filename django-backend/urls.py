from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import CustomTokenObtainPairView, UsuarioViewSet

# Crear enrutador para el CRUD de Miembros (rol ADMIN)
router = DefaultRouter()
router.register(r'miembros', UsuarioViewSet, basename='miembro')

urlpatterns = [
    # API endpoints de Autenticación con JWT (SimpleJWT)
    path('api/auth/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # API endpoints de control del gimnasio (CRUD con Router)
    path('api/gym/', include(router.urls)),
]
