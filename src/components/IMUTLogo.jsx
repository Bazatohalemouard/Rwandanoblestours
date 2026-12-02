import PropTypes from "prop-types";
import "../styles/IMUTLogo.css";

export const IMUTLogo = ({ size = 40, light = false }) => (
  <img
    src="/logo-rwanda-nobles.png"
    alt="Rwanda Nobles Tours Ltd"
    className="imut-logo"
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

IMUTLogo.propTypes = {
  size: PropTypes.number,
  light: PropTypes.bool,
};