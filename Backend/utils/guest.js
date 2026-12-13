import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
export const guestProfile = { username: "Guest", guest: true };
export function startGuest(req, res) {
  const token = jwt.sign(
    { guest: true, jti: randomUUID() },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "1h" },
  );
  const options = { httpOnly: true, secure: true, sameSite: "none", path: "/" };
  return res
    .clearCookie("refreshToken", options)
    .cookie("accessToken", token, options)
    .json({ data: { user: guestProfile } });
}
// Guest sessions never have a database identity or access to account routes.
export function allowGuest(verifyUser) {
  return (req, res, next) => {
    const token = req.cookies?.accessToken;
    if (token) {
      try {
        const session = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        if (session.guest === true && !session._id) {
          req.user = guestProfile;
          return next();
        }
      } catch {
        /* Normal session middleware returns the auth error. */
      }
    }
    return verifyUser(req, res, next);
  };
}
