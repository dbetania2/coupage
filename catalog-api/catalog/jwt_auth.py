from typing import Any
import jwt
from django.conf import settings
from django.http import HttpRequest, JsonResponse
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt import state as simplejwt_state
from rest_framework_simplejwt.backends import TokenBackend
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


class TokenBackendConKid(TokenBackend):
    # Extiende el motor de SimpleJWT para agregar el identificador de clave (kid) en el header del JWT
    def __init__(self, *args: Any, key_id: str = "coupage-key-1", **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.key_id = key_id

    def encode(self, payload: dict[str, Any]) -> str:
        datos_token = payload.copy()
        if self.audience is not None:
            datos_token["aud"] = self.audience
        if self.issuer is not None:
            datos_token["iss"] = self.issuer

        cabeceras_jwt = {"kid": self.key_id}
        token_firmado = jwt.encode(
            datos_token,
            self.prepared_signing_key,
            algorithm=self.algorithm,
            headers=cabeceras_jwt,
            json_encoder=self.json_encoder,
        )
        if isinstance(token_firmado, bytes):
            return token_firmado.decode("utf-8")
        return token_firmado


def construir_backend_jwt() -> TokenBackendConKid:
    # Arma el motor de firma RS256 usando los valores cargados en settings.py
    config_jwt = settings.SIMPLE_JWT
    algoritmo = config_jwt["ALGORITHM"]
    clave_firma = config_jwt["SIGNING_KEY"]
    clave_verificacion = config_jwt["VERIFYING_KEY"]
    audiencia = config_jwt["AUDIENCE"]
    emisor = config_jwt["ISSUER"]
    kid = settings.JWT_KEY_ID

    motor = TokenBackendConKid(
        algorithm=algoritmo,
        signing_key=clave_firma,
        verifying_key=clave_verificacion,
        audience=audiencia,
        issuer=emisor,
        key_id=kid,
    )
    return motor


def activar_backend_jwt_con_kid() -> TokenBackendConKid:
    # Reemplaza el motor global de SimpleJWT para que login y refresh firmen siempre con kid
    motor = construir_backend_jwt()
    simplejwt_state.token_backend = motor
    return motor


def cargar_datos_usuario_en_token(token: RefreshToken | AccessToken, user: Any) -> None:
    # Completa los campos que Node necesita leer para saber quién es el usuario y qué rol tiene
    id_texto = str(user.id)
    es_admin = bool(user.is_staff or user.is_superuser)
    rol_usuario = "admin" if es_admin else "cliente"
    email_usuario = user.email or f"{user.username}@coupage.local"

    token["sub"] = id_texto
    token["email"] = email_usuario
    token["is_staff"] = es_admin
    token["rol"] = rol_usuario


class CoupageAccessToken(AccessToken):
    # Access token que se asegura de usar el motor con kid
    @property
    def token_backend(self) -> TokenBackend:
        return activar_backend_jwt_con_kid()


class CoupageRefreshToken(RefreshToken):
    # Refresh token que genera access tokens con kid y conserva los datos del usuario
    access_token_class = CoupageAccessToken

    @property
    def token_backend(self) -> TokenBackend:
        return activar_backend_jwt_con_kid()

    @classmethod
    def for_user(cls, user: Any) -> "CoupageRefreshToken":
        token = super().for_user(user)
        cargar_datos_usuario_en_token(token, user)
        return token


class CoupageTokenObtainPairSerializer(TokenObtainPairSerializer):
    # Serializer de login que emite el par refresh + access con formato RS256 compatible con Node
    token_class = CoupageRefreshToken

    @classmethod
    def get_token(cls, user: Any) -> CoupageRefreshToken:
        activar_backend_jwt_con_kid()
        token = CoupageRefreshToken.for_user(user)
        return token


class CoupageTokenRefreshSerializer(TokenRefreshSerializer):
    # Serializer de renovación para que el nuevo access token mantenga el kid y los datos del usuario
    token_class = CoupageRefreshToken

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        activar_backend_jwt_con_kid()
        resultado = super().validate(attrs)
        return resultado


class VistaLoginJwt(TokenObtainPairView):
    # Vista de login protegida contra fuerza bruta (máximo 10 intentos por minuto)
    serializer_class = CoupageTokenObtainPairSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"


class VistaRefreshJwt(TokenRefreshView):
    # Vista para renovar el access token vencido usando el refresh token
    serializer_class = CoupageTokenRefreshSerializer


def obtener_claves_publicas(request: HttpRequest) -> JsonResponse:
    # Endpoint público para que Node pueda consultar la clave pública vigente por su kid
    kid = settings.JWT_KEY_ID
    clave_publica = settings.JWT_PUBLIC_KEY
    diccionario_claves = {kid: clave_publica}
    respuesta = JsonResponse(diccionario_claves)
    return respuesta

