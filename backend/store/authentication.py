from rest_framework import exceptions
from rest_framework.authentication import TokenAuthentication


class DjongoSafeTokenAuthentication(TokenAuthentication):
    """Token auth without select_related('user') to avoid Djongo SQL JOIN errors."""

    def authenticate_credentials(self, key):
        model = self.get_model()
        try:
            token = model.objects.get(key=key)
        except model.DoesNotExist:
            raise exceptions.AuthenticationFailed('Invalid or expired authentication token.')

        if not token.user.is_active:
            raise exceptions.AuthenticationFailed('User account is inactive.')

        return (token.user, token)
