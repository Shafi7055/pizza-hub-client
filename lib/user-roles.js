const dashboardPaths = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

export function getDashboardPath(role) {
  return dashboardPaths[role] || "/dashboard";
}

export function getSignInDestination(role, requestedPath) {
  const canReturnToRequestedPath =
    role === "customer" &&
    requestedPath &&
    !requestedPath.startsWith("//") &&
    (requestedPath === "/cart" || requestedPath.startsWith("/menu/"));
  return canReturnToRequestedPath ? requestedPath : getDashboardPath(role);
}
