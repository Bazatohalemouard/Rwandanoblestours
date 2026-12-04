import PropTypes from "prop-types";
import "../styles/BrandLogo.css";

export const BrandLogo = ({ size = 40, light = false }) => (
  <img
    src="/logo-rwanda-nobles.png"
    alt="Rwanda Noble Tours Ltd logo"
    className="brand-logo"
    data-light={light}
    style={{
      height: size,
      width: size,
      objectFit: "cover",
      borderRadius: "50%",
      display: "block",
      flexShrink: 0,
      marginTop: 5,
    }}
  />
);

BrandLogo.propTypes = {
  size: PropTypes.number,
  light: PropTypes.bool,
};
