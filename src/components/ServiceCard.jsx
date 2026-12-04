import PropTypes from "prop-types";

const PLACEHOLDER = "/images/img_placeholder.png";

const ServiceCard = ({ service, index, onContact, highlighted, cardRef }) => (
  <article
    className={`svc-card${highlighted ? " is-highlighted" : ""}`}
    ref={cardRef}
    style={{ animationDelay: `${index * 0.05}s` }}
  >
    <button
      type="button"
      className="svc-card-media"
      onClick={() => onContact(service.id)}
      aria-label={`Open ${service.name}`}
    >
      <img
        src={service.image || PLACEHOLDER}
        alt=""
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = PLACEHOLDER;
        }}
      />
      <span className="svc-card-index" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
    </button>

    <div className="svc-card-body">
      <p className="svc-card-tagline">{service.tagline}</p>
      <h2 className="svc-card-title">
        <button type="button" onClick={() => onContact(service.id)}>
          {service.name}
        </button>
      </h2>
      <p className="svc-card-desc">{service.description}</p>

      {Array.isArray(service.highlights) && service.highlights.length > 0 ? (
        <ul className="svc-card-points">
          {service.highlights.slice(0, 3).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : null}

      <button type="button" className="svc-card-link" onClick={() => onContact(service.id)}>
        {service.cta || "See details"}
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </article>
);

ServiceCard.propTypes = {
  service: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  onContact: PropTypes.func.isRequired,
  highlighted: PropTypes.bool,
  cardRef: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
};

ServiceCard.defaultProps = {
  highlighted: false,
  cardRef: undefined,
};

export default ServiceCard;
