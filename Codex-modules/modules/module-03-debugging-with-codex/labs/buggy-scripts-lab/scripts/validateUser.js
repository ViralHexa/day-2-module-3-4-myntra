const userPayload = process.argv[2];
let user;

if (userPayload) {
  try {
    user = JSON.parse(userPayload);
  } catch (error) {
    console.error("Invalid user JSON:", error.message);
    process.exit(1);
  }
}

function describeAccess(u) {
  if (!u || !Array.isArray(u.roles)) {
    return "No roles assigned";
  }

  return u.roles.map((role) => role.toUpperCase()).join(", ");
}

console.log("User access:", describeAccess(user));
