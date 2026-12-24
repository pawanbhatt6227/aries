export const ROLE_HIERARCHY = {
  viewer: 1,
  observer: 2,
  supervisor: 3,
};

export const hasMinimumRole = (userRole, requiredRole) => {
  const userLevel = ROLE_HIERARCHY[userRole];

  const requiredLevel = ROLE_HIERARCHY[requiredRole];

  if (!userLevel || !requiredLevel) {
    return false;
  }

  return userLevel >= requiredLevel;
};
