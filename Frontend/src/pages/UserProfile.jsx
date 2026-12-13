import React, { useContext } from "react";
import { UserContext } from "../context/UserContext";
export default function UserProfile() {
  const {
    userInfo: { data: user },
    logout,
  } = useContext(UserContext);
  return (
    <section className="panel profile">
      <h2>My profile</h2>
      <dl>
        <dt>Username</dt>
        <dd>{user.username}</dd>
        {!user.guest && (
          <>
            <dt>Full name</dt>
            <dd>{user.fullname}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </>
        )}
      </dl>
      <button className="outline" onClick={logout}>
        Log out
      </button>
    </section>
  );
}
