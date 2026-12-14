import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Doctormenu } from "../../data";
import "./menu.scss";
import { useDoctorRequest } from "../../context/DoctorNotificationProvider";

const DoctorTopNavMenu = () => {
  const userId = localStorage.getItem("authUserId") || "";
  const EXCLUDED: string[] = ["logs"];
  const { newCount, ongoingCount } = useDoctorRequest();

  const [open, setOpen] = useState(false);

  // Lock scroll when open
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
          {Doctormenu.map((group) =>
            group.listItems
              .filter(
                (item) =>
                  !EXCLUDED.includes(item.title?.toLowerCase())
              )
              .map((item) => {
                const finalUrl = item.url.replace(":id", userId);

                const isJobTab =
                  item.title?.toLowerCase().includes("job") ||
                  item.url.toLowerCase().includes("job");

                return (
                  <NavLink
                    key={item.id}
                    to={finalUrl}
                    end={!isJobTab}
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

                      {item.title === "New Request" &&
                        newCount > 0 && (
                          <span className="badge">
                            {newCount}
                          </span>
                        )}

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

export default DoctorTopNavMenu;
