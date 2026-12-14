import { NavLink } from "react-router-dom";
import { Adminmenu } from "../../data";
import "./menu.scss";

const AdminTopNavMenu = () => {
  // Optional exclusions if needed later
  const EXCLUDED: string[] = [];

  return (
    <div className="top-nav-menu">
      {Adminmenu.map((group) =>
        group.listItems
          .filter(
            (item) =>
              !EXCLUDED.includes(item.title?.toLowerCase())
          )
          .map((item) => (
            <NavLink
              key={item.id}
              to={item.url}
              className={({ isActive }) =>
                isActive ? "top-nav-item active" : "top-nav-item"
              }
            >
              <div
                className="icon"
                style={{
                  WebkitMaskImage: `url(${item.icon})`,
                  maskImage: `url(${item.icon})`,
                }}
              />
              <span className="title">{item.title}</span>
            </NavLink>
          ))
      )}
    </div>
  );
};

export default AdminTopNavMenu;
