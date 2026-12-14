import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { clinicmenu } from "../../data";
import "./menu.scss";
import { useClinicRequest } from "../../context/ClinicRequestSubscriptionProvider";

const TopNavMenu = () => {
  const idenNum = localStorage.getItem("clinicId") || "";
  const { newCount, ongoingCount } = useClinicRequest(); // ✅ KEEP THIS
  const [open, setOpen] = useState(false);

  const EXCLUDED = ["backups", "settings", "charts", "logs", "patients"];

  // 🔥 Lock background scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`menu-backdrop ${open ? "show" : ""}`}
        onClick={() => setOpen(false)}
      />

      <div className="top-nav-container">
        {/* Hamburger */}
        <div
  className={`hamburger ${open ? "active" : ""}`}
  onClick={() => setOpen(!open)}
>
  <img
    src="/hamburger.svg"
    alt="menu"
    style={{
      width: 42,
      height: 42,
      cursor: "pointer",
      marginTop: 10,
    }}
  />
</div>


        {/* Menu */}
        <div className={`top-nav-menu ${open ? "open" : ""}`}>
          {clinicmenu.map((group) =>
            group.listItems
              .filter(
                (item) =>
                  !EXCLUDED.includes(item.title?.toLowerCase())
              )
              .map((item) => {
                const finalUrl = item.url.replace(":id", idenNum);
                const isJobTab =
                  item.title?.toLowerCase().startsWith("job");

                return (
                  <NavLink
                    key={item.id}
                    to={finalUrl}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `top-nav-item ${isActive ? "active" : ""} ${
                        isJobTab ? "glitter" : ""
                      }`
                    }
                  >
                    <div className="icon-wrapper">
                      <div
                        className="icon"
                        style={{
                          WebkitMaskImage: `url(${item.icon})`,
                          maskImage: `url(${item.icon})`,
                        }}
                      />

                      {/* 🔴 NEW REQUEST BADGE */}
                      {item.title === "New Request" &&
                        newCount > 0 && (
                          <span className="badge">
                            {newCount}
                          </span>
                        )}

                      {/* 🟡 ONGOING REQUEST BADGE */}
                      {item.title === "Ongoing Request" &&
                        ongoingCount > 0 && (
                          <span className="badge">
                            {ongoingCount}
                          </span>
                        )}
                    </div>

                    <span className="title">
                      {item.title}
                    </span>

                    {isJobTab && (
                      <span className="star">★</span>
                    )}
                  </NavLink>
                );
              })
          )}
        </div>
      </div>
    </>
  );
};

export default TopNavMenu;
