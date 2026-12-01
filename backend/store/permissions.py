from rest_framework.permissions import BasePermission


class IsAdminStaff(BasePermission):
    """Allow access only to authenticated staff/admin users."""

    message = 'Administrator permissions are required for this action.'

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
