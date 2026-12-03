import jwt
from django.contrib.auth.models import User
from django.core.cache import cache
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class JwtRs256CompatibilidadNodeTests(APITestCase):
    # Prueba que los tokens emitidos por Django cumplan todos los requisitos del verificador de Node
    def setUp(self) -> None:
        cache.clear()
        self.admin_user = User.objects.create_superuser(
            username="admin_rs256",
            email="admin_rs256@coupage.com",
            password="PasswordSegura123!",
        )

    def test_login_emite_token_rs256_con_kid_y_claims_para_node(self) -> None:
        # Pedimos la clave pública publicada por Django
        url_claves = reverse("auth_public_keys")
        respuesta_claves = self.client.get(url_claves)
        self.assertEqual(respuesta_claves.status_code, status.HTTP_200_OK)

        diccionario_claves = respuesta_claves.json()
        self.assertIn("coupage-key-1", diccionario_claves)
        clave_publica_pem = diccionario_claves["coupage-key-1"]

        # Iniciamos sesión con el usuario admin
        url_login = reverse("token_obtain_pair")
        credenciales = {
            "username": "admin_rs256",
            "password": "PasswordSegura123!",
        }
        respuesta_login = self.client.post(url_login, credenciales)
        self.assertEqual(respuesta_login.status_code, status.HTTP_200_OK)

        access_token = respuesta_login.data["access"]
        header_jwt = jwt.get_unverified_header(access_token)
        self.assertEqual(header_jwt["alg"], "RS256")
        self.assertEqual(header_jwt["kid"], "coupage-key-1")

        # Verificamos la firma únicamente con la clave pública como lo hace Node
        algoritmos_validos = ["RS256"]
        payload = jwt.decode(
            access_token,
            clave_publica_pem,
            algorithms=algoritmos_validos,
            audience="coupage-orders-api",
            issuer="coupage-auth",
        )
        id_esperado = str(self.admin_user.id)
        self.assertEqual(payload["sub"], id_esperado)
        self.assertEqual(payload["rol"], "admin")
        self.assertTrue(payload["is_staff"])
        self.assertEqual(payload["email"], "admin_rs256@coupage.com")

    def test_refresh_mantiene_kid_y_claims_de_admin(self) -> None:
        # Comprobamos que al renovar el access token vencido siga viniendo con kid y rol admin
        url_login = reverse("token_obtain_pair")
        credenciales = {
            "username": "admin_rs256",
            "password": "PasswordSegura123!",
        }
        respuesta_login = self.client.post(url_login, credenciales)
        refresh_token = respuesta_login.data["refresh"]

        url_refresh = reverse("token_refresh")
        datos_refresh = {"refresh": refresh_token}
        respuesta_refresh = self.client.post(url_refresh, datos_refresh)
        self.assertEqual(respuesta_refresh.status_code, status.HTTP_200_OK)

        nuevo_access = respuesta_refresh.data["access"]
        header_nuevo = jwt.get_unverified_header(nuevo_access)
        self.assertEqual(header_nuevo["alg"], "RS256")
        self.assertEqual(header_nuevo["kid"], "coupage-key-1")

        url_claves = reverse("auth_public_keys")
        clave_publica_pem = self.client.get(url_claves).json()["coupage-key-1"]
        algoritmos_validos = ["RS256"]
        payload_nuevo = jwt.decode(
            nuevo_access,
            clave_publica_pem,
            algorithms=algoritmos_validos,
            audience="coupage-orders-api",
            issuer="coupage-auth",
        )
        self.assertEqual(payload_nuevo["rol"], "admin")
        self.assertEqual(payload_nuevo["sub"], str(self.admin_user.id))

