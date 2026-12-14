import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAuthSession } from "aws-amplify/auth";

interface RequireAuthProps {
  allowedGroups: string[];
  children: JSX.Element;
}

const RequireAuth = ({ allowedGroups, children }: RequireAuthProps) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verify = async () => {
      try {
        const session = await fetchAuthSession();

        const groups =
          session.tokens?.accessToken?.payload["cognito:groups"] as
            | string[]
            | undefined;

        if (!groups || groups.length === 0) {
          redirectToLogin();
          return;
        }

        const authorized = allowedGroups.some((g) =>
          groups.includes(g)
        );

        if (!authorized) {
          redirectToLogin();
          return;
        }

        setChecking(false);
      } catch (err) {
        redirectToLogin();
      }
    };

    const redirectToLogin = () => {
      // 🔥 ADMIN goes to adminLogin
      if (allowedGroups.includes("Admin")) {
        navigate("/adminLogin", { replace: true });
      } else {
        // Doctor / Clinic
        navigate("/login", { replace: true });
      }
    };

    verify();
  }, [allowedGroups, navigate]);

  if (checking) {
    return (
      <div style={{ width: "100%", textAlign: "center", marginTop: 50 }}>
        <h3>Checking authentication…</h3>
      </div>
    );
  }

  return children;
};

export default RequireAuth;
