import os
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa


# Valores fijos que comparten Django y Node para reconocer los tokens
JWT_ISSUER = "coupage-auth"
JWT_AUDIENCE = "coupage-orders-api"
DEFAULT_KEY_ID = "coupage-key-1"

# Guardamos el par de desarrollo en memoria para no regenerarlo cada vez
_PAR_CLAVES_LOCAL: tuple[str, str] | None = None


def limpiar_clave_pem(texto_crudo: str) -> str:
    # Quita espacios, comillas sobrantes de Render y arregla los saltos de línea \n
    texto_sin_espacios = texto_crudo.strip()
    texto_sin_comillas = texto_sin_espacios.strip('"').strip("'").strip()
    texto_normalizado = texto_sin_comillas.replace("\\n", "\n")
    return texto_normalizado


def generar_claves_rsa_locales() -> tuple[str, str]:
    # Genera un par de claves RSA de respaldo cuando corremos en local o en tests sin claves en el .env
    global _PAR_CLAVES_LOCAL
    if _PAR_CLAVES_LOCAL is not None:
        return _PAR_CLAVES_LOCAL

    exponente_publico = 65537
    tamanio_bits = 2048
    clave_privada_obj = rsa.generate_private_key(
        public_exponent=exponente_publico,
        key_size=tamanio_bits,
    )
    clave_publica_obj = clave_privada_obj.public_key()

    formato_pem = serialization.Encoding.PEM
    formato_privado = serialization.PrivateFormat.PKCS8
    sin_cifrado = serialization.NoEncryption()
    bytes_privada = clave_privada_obj.private_bytes(
        encoding=formato_pem,
        format=formato_privado,
        encryption_algorithm=sin_cifrado,
    )

    formato_publico = serialization.PublicFormat.SubjectPublicKeyInfo
    bytes_publica = clave_publica_obj.public_bytes(
        encoding=formato_pem,
        format=formato_publico,
    )

    privada_pem = bytes_privada.decode("utf-8")
    publica_pem = bytes_publica.decode("utf-8")
    _PAR_CLAVES_LOCAL = (privada_pem, publica_pem)
    return _PAR_CLAVES_LOCAL


def obtener_configuracion_claves_jwt() -> dict[str, str]:
    # Lee las claves RSA del .env o usa un par local si faltan
    kid_crudo = os.getenv("JWT_KEY_ID", DEFAULT_KEY_ID)
    kid = kid_crudo.strip() or DEFAULT_KEY_ID

    privada_env = os.getenv("JWT_PRIVATE_KEY", "")
    publica_env = os.getenv("JWT_PUBLIC_KEY", "")

    privada_limpia = limpiar_clave_pem(privada_env)
    publica_limpia = limpiar_clave_pem(publica_env)

    if privada_limpia and publica_limpia:
        datos_claves = {
            "kid": kid,
            "private_key": privada_limpia,
            "public_key": publica_limpia,
        }
        return datos_claves

    privada_local, publica_local = generar_claves_rsa_locales()
    datos_respaldo = {
        "kid": kid,
        "private_key": privada_local,
        "public_key": publica_local,
    }
    return datos_respaldo

