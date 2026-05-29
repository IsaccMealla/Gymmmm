from django.contrib.auth.models import AbstractUser
from django.db import models

class Usuario(AbstractUser):
    # Definición de Roles del Gimnasio
    ADMIN = 'admin'
    TRAINER = 'trainer'
    CLIENT = 'client'
    
    ROL_CHOICES = [
        (ADMIN, 'Administrador'),
        (TRAINER, 'Entrenador'),
        (CLIENT, 'Cliente'),
    ]

    # Definición de Estados de Membresía o Cuenta
    ACTIVO = 'activo'
    INACTIVO = 'inactivo'
    
    ESTADO_CHOICES = [
        (ACTIVO, 'Activo'),
        (INACTIVO, 'Inactivo'),
    ]

    rol = models.CharField(
        max_length=15, 
        choices=ROL_CHOICES, 
        default=CLIENT,
        help_text="Rol asignado para el control de accesos basados en roles (RBAC)"
    )
    
    estado = models.CharField(
        max_length=15, 
        choices=ESTADO_CHOICES, 
        default=ACTIVO,
        help_text="Estado actual de la membresía del usuario o accesos al sistema"
    )

    telefono = models.CharField(max_length=20, blank=True, null=True)
    fecha_nacimiento = models.DateField(blank=True, null=True)

    PLAN_CHOICES = [
        ('mensual', 'Mensual'),
        ('trimestral', 'Trimestral'),
        ('anual', 'Anual'),
    ]

    plan_asignado = models.CharField(
        max_length=20,
        choices=PLAN_CHOICES,
        default='mensual',
        help_text="Plan de membresía asignado"
    )

    vencimiento_membresia = models.DateField(
        blank=True,
        null=True,
        help_text="Fecha de vencimiento de la membresía"
    )

    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"

    def __str__(self):
        return f"{self.get_full_name()} ({self.get_rol_display()}) - {self.email}"


class Rutina(models.Model):
    cliente = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='routines', 
        limit_choices_to={'rol': 'client'}
    )
    creada_por = models.ForeignKey(
        Usuario, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='assigned_routines', 
        limit_choices_to={'rol': 'trainer'}
    )
    fecha_creacion = models.DateField(auto_now_add=True)
    nombre = models.CharField(max_length=100, default="Rutina de Fuerza")
    activo = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Rutina"
        verbose_name_plural = "Rutinas"

    def __str__(self):
        return f"Rutina {self.nombre} para {self.cliente.username}"


class Ejercicio(models.Model):
    DIA_CHOICES = [
        ('dia_1', 'Día 1: Empuje'),
        ('dia_2', 'Día 2: Tracción'),
        ('dia_3', 'Día 3: Pierna'),
        ('dia_4', 'Día 4: Cardio/Funcional'),
        ('dia_5', 'Día 5: Core/Opcional'),
    ]

    rutina = models.ForeignKey(
        Rutina, 
        on_delete=models.CASCADE, 
        related_name='ejercicios'
    )
    dia_semana = models.CharField(
        max_length=20, 
        choices=DIA_CHOICES, 
        default='dia_1',
        help_text="Día o bloque de entrenamiento asignado"
    )
    nombre_ejercicio = models.CharField(max_length=150)
    grupo_muscular = models.CharField(max_length=50, blank=True, null=True)
    series = models.IntegerField(default=4)
    repeticiones = models.CharField(max_length=50, default="10-12")
    rpe_intensidad = models.CharField(
        max_length=50, 
        blank=True, 
        null=True, 
        help_text="RPE (ej: RPE 8) o Intensidad sugerida"
    )
    peso_sugerido = models.CharField(
        max_length=50, 
        blank=True, 
        null=True, 
        help_text="Peso Sugerido en kg o % de RM"
    )
    notas = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = "Ejercicio"
        verbose_name_plural = "Ejercicios"

    def __str__(self):
        return f"{self.nombre_ejercicio} ({self.get_dia_semana_display()})"


class MedidaCorporal(models.Model):
    cliente = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='medidas_corporales',
        limit_choices_to={'rol': 'client'}
    )
    fecha = models.DateField(auto_now_add=True)
    peso = models.FloatField(help_text="Peso en kg")
    porcentaje_grasa = models.FloatField(help_text="% de Grasa Corporal")
    porcentaje_musculo = models.FloatField(help_text="% de Masa Muscular")
    brazo = models.FloatField(help_text="Medida de brazo en cm")
    cintura = models.FloatField(help_text="Medida de cintura en cm")
    pierna = models.FloatField(help_text="Medida de pierna en cm")
    imc = models.FloatField(help_text="Índice de Masa Corporal")

    class Meta:
        verbose_name = "Medida Corporal"
        verbose_name_plural = "Medidas Corporales"
        ordering = ['-fecha']

    def __str__(self):
        return f"Medida de {self.cliente.username} - {self.fecha} ({self.peso} kg)"


class HistorialEntrenamiento(models.Model):
    cliente = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='historial_entrenamientos',
        limit_choices_to={'rol': 'client'}
    )
    fecha = models.DateField()
    ejercicio = models.CharField(max_length=150)
    peso_levantado = models.FloatField(help_text="Peso levantado en kg")
    series_completadas = models.IntegerField(default=4)
    repeticiones_completadas = models.CharField(max_length=50, default="10")
    rpe = models.CharField(max_length=20, blank=True, null=True, help_text="RPE percibido")
    notas = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = "Historial de Entrenamiento"
        verbose_name_plural = "Historiales de Entrenamientos"
        ordering = ['-fecha']

    def __str__(self):
        return f"{self.cliente.username} - {self.ejercicio} - {self.fecha} - {self.peso_levantado} kg"


class Suscripcion(models.Model):
    ESTADOS = [
        ('active', 'Activa (Active)'),
        ('past_due', 'En Mora (Past Due)'),
        ('canceled', 'Cancelada (Canceled)'),
    ]

    usuario = models.OneToOneField(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='suscripcion',
        limit_choices_to={'rol': 'client'}
    )
    plan = models.CharField(
        max_length=20, 
        choices=Usuario.PLAN_CHOICES, 
        default='mensual'
    )
    estado = models.CharField(
        max_length=20, 
        choices=ESTADOS, 
        default='active'
    )
    fecha_inicio = models.DateField(auto_now_add=True)
    proximo_cobro = models.DateField(help_text="Fecha exacta de próximo cobro")

    class Meta:
        verbose_name = "Suscripción"
        verbose_name_plural = "Suscripciones"

    def __str__(self):
        return f"Membresía {self.plan.upper()} ({self.get_estado_display()}) - {self.usuario.username}"


class MetodoPago(models.Model):
    TIPOS = [
        ('tarjeta', 'Tarjeta de Crédito'),
        ('efectivo', 'Efectivo en Recepción'),
    ]

    usuario = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='metodos_pago'
    )
    tipo = models.CharField(
        max_length=20, 
        choices=TIPOS, 
        default='tarjeta'
    )
    marca_tarjeta = models.CharField(
        max_length=50, 
        blank=True, 
        null=True, 
        help_text="Ej: Visa, Mastercard"
    )
    ultimos_cuatro = models.CharField(
        max_length=4, 
        blank=True, 
        null=True, 
        help_text="Últimos 4 dígitos de la tarjeta"
    )
    expiracion = models.CharField(
        max_length=5, 
        blank=True, 
        null=True, 
        help_text="Formato MM/AA"
    )
    predeterminado = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Método de Pago"
        verbose_name_plural = "Métodos de Pago"

    def __str__(self):
        if self.tipo == 'tarjeta':
            return f"Visa **** {self.ultimos_cuatro} de {self.usuario.username}"
        return f"Efectivo en Recepción de {self.usuario.username}"


class Factura(models.Model):
    PASARELAS = [
        ('Stripe', 'Stripe Secure Elements'),
        ('Efectivo', 'Efectivo Recepción'),
    ]
    ESTADOS_FACTURA = [
        ('Aprobado', 'Aprobado'),
        ('Rechazado', 'Rechazado'),
        ('Pendiente', 'Pendiente'),
    ]

    usuario = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='facturas'
    )
    suscripcion = models.ForeignKey(
        Suscripcion, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='facturas'
    )
    fecha_emision = models.DateTimeField(auto_now_add=True)
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    pasarela = models.CharField(
        max_length=20, 
        choices=PASARELAS, 
        default='Stripe'
    )
    transaccion_id = models.CharField(
        max_length=100, 
        unique=True, 
        help_text="Identulador de cargo referencial de la pasarela"
    )
    estado = models.CharField(
        max_length=20, 
        choices=ESTADOS_FACTURA, 
        default='Aprobado'
    )

    class Meta:
        verbose_name = "Factura"
        verbose_name_plural = "Facturas"
        ordering = ['-fecha_emision']

    def __str__(self):
        return f"Factura {self.id} - {self.usuario.username} - ${self.monto}"


class PlanNutricional(models.Model):
    cliente = models.OneToOneField(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='plan_nutricional',
        limit_choices_to={'rol': 'client'}
    )
    entrenador = models.ForeignKey(
        Usuario, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='planes_nutricionales_creados',
        limit_choices_to={'rol': 'trainer'}
    )
    fecha_actualizado = models.DateTimeField(auto_now=True)
    meta_calorias = models.PositiveIntegerField(default=2000, help_text="Meta diaria de calorías en kcal")
    meta_proteinas = models.PositiveIntegerField(default=150, help_text="Meta diaria de proteínas en gramos")
    meta_carbohidratos = models.PositiveIntegerField(default=200, help_text="Meta diaria de carbohidratos en gramos")
    meta_grasas = models.PositiveIntegerField(default=70, help_text="Meta diaria de grasas en gramos")

    class Meta:
        verbose_name = "Plan Nutricional"
        verbose_name_plural = "Planes Nutricionales"

    def __str__(self):
        return f"Plan Nutricional - {self.cliente.username} (Meta: {self.meta_calorias} kcal)"


class Comida(models.Model):
    COMIDA_CHOICES = [
        ('Desayuno', 'Desayuno'),
        ('Almuerzo', 'Almuerzo'),
        ('Merienda', 'Merienda'),
        ('Cena', 'Cena'),
        ('Post-Entrenamiento', 'Post-Entrenamiento'),
    ]

    plan_nutricional = models.ForeignKey(
        PlanNutricional, 
        on_delete=models.CASCADE, 
        related_name='comidas'
    )
    tipo = models.CharField(
        max_length=30, 
        choices=COMIDA_CHOICES, 
        help_text="Momento o comida del día"
    )
    alimentosSelected = models.TextField(help_text="Nombre de alimentos seleccionados o descripción corta")
    proteinas = models.PositiveIntegerField(default=0, help_text="Proteínas en gramos de este bloque")
    carbohidratos = models.PositiveIntegerField(default=0, help_text="Carbohidratos en gramos de este bloque")
    grasas = models.PositiveIntegerField(default=0, help_text="Grasas en gramos de este bloque")
    calorias = models.PositiveIntegerField(default=0, help_text="Calorías totales de este bloque")
    instrucciones = models.TextField(blank=True, null=True, help_text="Instrucciones de preparación")

    class Meta:
        verbose_name = "Comida"
        verbose_name_plural = "Comidas"
        ordering = ['tipo']

    def __str__(self):
        return f"{self.tipo} - {self.plan_nutricional.cliente.username} ({self.calorias} kcal)"


class NotificacionUsuario(models.Model):
    TONO_CHOICES = [
        ('warning', 'Agresivo / Alerta'),
        ('info', 'Informativo'),
        ('success', 'Éxito / Motivacional'),
        ('alert', 'Exigente'),
    ]

    usuario = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='notificaciones'
    )
    contenido = models.TextField(help_text="Cuerpo de la notificación directa empática/agresiva")
    tipo = models.CharField(
        max_length=20, 
        choices=TONO_CHOICES, 
        default='info'
    )
    leido = models.BooleanField(default=False)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Notificación de Usuario"
        verbose_name_plural = "Notificaciones de Usuarios"
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f"Noti ({self.get_tipo_display()}) -> {self.usuario.username} - {'Leído' if self.leido else 'No leído'}"



